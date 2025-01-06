import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { UserService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import * as bcrypt from 'bcrypt';
import * as nodemailer from 'nodemailer';
import * as dotenv from 'dotenv';

dotenv.config();

@Injectable()
export class AuthService {
  private blacklistedTokens: Set<string> = new Set();
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException(
        '이메일 또는 비밀번호가 올바르지 않습니다.',
      );
    }
    const isPasswordMatching = await bcrypt.compare(password, user.password);
    if (!isPasswordMatching) {
      throw new UnauthorizedException(
        '이메일 또는 비밀번호가 올바르지 않습니다.',
      );
    }

    return user;
  }

  async login(loginDto: LoginDto): Promise<{ accessToken: string }> {
    const { email, password } = loginDto;
    const user = await this.validateUser(email, password);
    const payload = {
      id: user.id,
      email: user.email,
      name: user.name,
      admin: user.admin,
    };
    const accessToken = this.jwtService.sign(payload, { expiresIn: '3h' });
    return { accessToken };
  }

  async loginAdmin(loginDto: LoginDto): Promise<{ accessToken: string }> {
    const { email, password } = loginDto;
    const user = await this.validateUser(email, password);

    if (!user.admin) {
      throw new ForbiddenException('관리자 권한이 없습니다.');
    }

    const payload = {
      id: user.id,
      email: user.email,
      name: user.name,
      admin: user.admin,
    };
    const accessToken = this.jwtService.sign(payload, { expiresIn: '3h' });
    return { accessToken };
  }

  async logout(token: string): Promise<void> {
    this.blacklistedTokens.add(token);
  }

  isTokenBlacklisted(token: string): boolean {
    return this.blacklistedTokens.has(token);
  }

  private async sendEmail(email: string, token: string): Promise<void> {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT, 10),
      secure: false,
      auth: {
        user: process.env.NAVER_EMAIL,
        pass: process.env.NAVER_PASSWORD,
      },
    });

    const resetLink = `${process.env.RESET_PASSWORD_URL}/${token}`;
    console.log(`Reset Link Sent: ${resetLink}`);
    const mailOptions = {
      from: `"Do가자" <${process.env.NAVER_EMAIL}>`,
      to: email,
      subject: '비밀번호 재설정 요청',
      text: `비밀번호를 재설정하려면 다음 링크를 클릭하세요: ${resetLink}`,
      html: `<p>비밀번호를 재설정하려면 다음 링크를 클릭하세요: <a href="${resetLink}">여기</a></p>`,
    };

    await transporter.sendMail(mailOptions);
    console.log(`비밀번호 재설정 링크가 ${email}로 전송되었습니다.`);
  }

  //비밀번호 재설정 요청
  async sendResetLink(email: string): Promise<string> {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('이메일을 찾을 수 없습니다.');
    }

    const resetToken = this.generateResetToken(email);
    await this.sendEmail(email, resetToken);

    return '비밀번호 재설정 링크가 이메일로 전송되었습니다.';
  }

  private validateNewPassword(
    newPassword: string,
    confirmPassword: string,
  ): void {
    if (newPassword !== confirmPassword) {
      throw new BadRequestException(
        '비밀번호와 비밀번호 확인이 일치하지 않습니다.',
      );
    }
  }

  //비밀번호 재설정
  async resetPassword(
    token: string,
    resetPasswordDto: ResetPasswordDto,
  ): Promise<string> {
    console.log('Reset Token:', token);
    console.log('Reset DTO:', resetPasswordDto);
    const { newPassword, confirmPassword } = resetPasswordDto;

    this.validateNewPassword(newPassword, confirmPassword);

    const user = await this.validateResetToken(token);
    console.log('Validated User:', user);
    if (!user) {
      throw new BadRequestException('유효하지 않은 토큰입니다.');
    }
    const existingUser = await this.userService.findByEmail(user.email);
    if (!existingUser || existingUser.deletedAt) {
      throw new BadRequestException('유효하지 않은 사용자입니다.');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    console.log('Hashed Password (Generated):', hashedPassword);
    await this.userService.updateUser(user.id, { password: hashedPassword });

    return '비밀번호가 성공적으로 변경되었습니다.';
  }

  private generateResetToken(email: string): string {
    const payload = { email };

    const token = this.jwtService.sign(payload, {
      secret: process.env.SECRET_KEY,
      expiresIn: '3h',
    });
    console.log('Generated Token:', token);
    return token;
  }

  //토큰 검증
  private async validateResetToken(token: string): Promise<any> {
    try {
      console.log('Validating Token:', token);
      const payload = this.jwtService.verify(token, {
        secret: process.env.SECRET_KEY,
      });
      console.log('Token Payload:', payload);
      const user = await this.userService.findByEmail(payload.email);
      if (!user || user.deletedAt) {
        throw new BadRequestException('유효하지 않은 사용자입니다.');
      }

      return user;
    } catch (error) {
      console.error('Token Verification Error:', error.message);
      if (error.name === 'TokenExpiredError') {
        throw new BadRequestException('토큰이 만료되었습니다.');
      }
      throw new BadRequestException('유효하지 않은 토큰입니다.');
    }
  }
}
