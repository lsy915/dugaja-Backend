# Backend

두가자 Backend
## 특징
 - RESTful API
 - Swagger 연동
 - WebSocket 지원 (Socket.io 사용)
   
   
**DB**
 - MYSQL
   
   
**ERD**
 - https://lucid.app/lucidchart/5d81eaf5-e726-4ac9-a54a-a8dec63bbd44/edit?viewport_loc=-82%2C91%2C2742%2C1343%2C0_0&invitationId=inv_48398812-5a4f-49c5-8fcb-9fdac0b196bc
   
   
**OPEN SWAGGER /api-docs**   
- http://localhost:<PORT>/api-docs
- http://localhost:3000/api-docs
- http://localhost:3003/api-docs
- https://kdt-react-node-1-team02.elicecoding.com/api-docs


## 환경 변수    
| 변수명               | 설명                                       |
|----------------------|--------------------------------------------|
| `PORT`              | 서버의 포트 번호                           |
| `DB_HOST`           | DB 주소                                    |
| `DB_PORT`           | DB 포트 번호                               |
| `DB_USERNAME`       | DB 사용자 이름                             |
| `DB_PASSWORD`       | DB 비밀번호                                |
| `DB_NAME`           | DB 이름                                    |
| `SECRET_KEY`        | 토큰 비밀 키                               |
| `NAVER_EMAIL`       | 이메일을 발송할 네이버의 이메일            |
| `NAVER_PASSWORD`    | 이메일을 발송할 네이버의 비밀번호          |
| `SMTP_HOST`         | 이메일 발송에 사용되는 SMTP 서버 주소 (예: `smtp.naver.com`) |
| `SMTP_PORT`         | 이메일 발송에 사용되는 SMTP 포트 번호 (예: `587`) |
| `RESET_PASSWORD_URL`| 비밀번호 재설정 URL (예: `서버주소/api/auth/password/reset`) |
| `API_KEY`           | 서울 실시간 도시데이터 API 사용을 위한 키                    |


**서울 실시간 도시데이터 :** https://data.seoul.go.kr/dataList/OA-21285/F/1/datasetView.do

## 제작자
| API | 담당자 |
|----------------------|--------------------------------------------|
| 인증 (`auth`) | 이희재 |
| 사용자 관리 (`user`) | 이희재 |
| 친구 관리 (`friend`) | 이희재 |
| 채팅 (`chat`) | 이희재 |
| 알림 (`notification`) | 이희재 |
| 북마크 (`bookmark`) | 이수엽 |
| 댓글 (`comment`) | 이수엽 |
| 게시물 (`post`) | 이수엽 |
| 신고 (`report`) | 이수엽 |
| 일정 관리 (`schedule`) | 이수엽 |
| 검색 (`search`) | 이수엽 |

## ETC
- **Logger**: FileLogger
  - 로그 파일 위치: `/logs/`
  - 파일명 형식: `app.log` -> `yyyy-mm-dd.log`
- **Docker**: 사용 가능

## NGINX
```nginx
server {
  server_name kdt-react-node-1-team02.elicecoding.com;

  location /upload/ {
        root /home/kdt/backend;
  }

  location /api {  # API 요청을 Express로 전달
        proxy_pass http://localhost:3003;  # Express 서버가 실행 중인 포트
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
  }

  location /socket.io/ {
        proxy_pass http://localhost:3003; # WebSocket 서버 주소
        proxy_http_version 1.1; # WebSocket은 HTTP/1.1 필요
        proxy_set_header Upgrade $http_upgrade; # WebSocket 업그레이드 헤더
        proxy_set_header Connection "upgrade"; # 연결 업그레이드
        proxy_set_header Host $host; # 요청 호스트 전달
        proxy_cache_bypass $http_upgrade; # 캐시 우회
  }

  location / {
        proxy_pass http://localhost:3000;
  }

    listen 443 ssl; # managed by Certbot
    ssl_certificate /etc/letsencrypt/live/kdt-react-node-1-team02.elicecoding.com/fullchain.pem; # managed by Certbot
    ssl_certificate_key /etc/letsencrypt/live/kdt-react-node-1-team02.elicecoding.com/privkey.pem; # managed by Certbot
    include /etc/letsencrypt/options-ssl-nginx.conf; # managed by Certbot
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem; # managed by Certbot
}

server {
    if ($host = kdt-react-node-1-team02.elicecoding.com) {
        return 301 https://$host$request_uri;
    } # managed by Certbot

  server_name kdt-react-node-1-team02.elicecoding.com;
    listen 80;
    return 404; # managed by Certbot
}
