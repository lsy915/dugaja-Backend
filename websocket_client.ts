import WebSocket from 'ws';

// WebSocket 연결 설정
const socket = new WebSocket(
  'ws://localhost:3000/?userId=1efc12d6-d990-6a50-aa97-54c0db3b9a3e',
);

// 연결 성공 이벤트
socket.on('open', () => {
  console.log('WebSocket 연결 성공');
});

// 메시지 수신 이벤트
socket.on('message', (data) => {
  console.log('서버로부터 메시지:', data.toString());
});

// 연결 종료 이벤트
socket.on('close', () => {
  console.log('WebSocket 연결 종료');
});

// 오류 발생 이벤트
socket.on('error', (error) => {
  console.error('WebSocket 오류:', error);
});
