# WebRTC Video Chat

WebRTCを使用したリアルタイムビデオ通話アプリケーションです。TypeScriptで実装されており、モダンで美しいUIを提供します。

## 機能

- 🎥 リアルタイムビデオ通話
- 🎤 音声通話
- 📹 ビデオのオン/オフ切り替え
- 🎤 マイクのオン/オフ切り替え
- 🏠 ルームベースの通話
- 📱 レスポンシブデザイン
- 🔄 自動接続管理

## 技術スタック

- **フロントエンド**: HTML5, CSS3, JavaScript (ES6+)
- **バックエンド**: Node.js, Express.js
- **リアルタイム通信**: Socket.IO
- **ビデオ通信**: WebRTC
- **開発言語**: TypeScript

## セットアップ

### 前提条件

- Node.js (v14以上)
- npm または yarn

### インストール

1. 依存関係をインストール:
```bash
npm install
```

2. TypeScriptをビルド:
```bash
npm run build
```

3. サーバーを起動:
```bash
npm start
```

4. ブラウザでアクセス:
```
http://localhost:3000
```

## 使用方法

1. ブラウザでアプリケーションにアクセス
2. ルームIDを入力（新しいルームを作成する場合は任意のID）
3. 「参加」ボタンをクリック
4. カメラとマイクの許可を承認
5. 他のユーザーが同じルームIDで参加すると通話開始

## 開発

### 開発モードでの実行

```bash
# TypeScriptの監視モード
npm run dev

# 別のターミナルでサーバー起動
npm start
```

### ファイル構造

```
webrtc-video-chat/
├── src/
│   └── server.ts          # サーバーサイドTypeScript
├── public/
│   ├── index.html         # メインHTML
│   ├── styles.css         # スタイルシート
│   └── app.js            # クライアントサイドJavaScript
├── dist/                 # ビルド出力
├── package.json
├── tsconfig.json
└── README.md
```

## WebRTCの仕組み

このアプリケーションは以下のWebRTC技術を使用しています：

1. **MediaStream API**: カメラとマイクからのメディアストリーム取得
2. **RTCPeerConnection**: P2P接続の確立
3. **ICE (Interactive Connectivity Establishment)**: NAT越えのための接続方法の検出
4. **STUNサーバー**: パブリックIPアドレスの取得

## シグナリングサーバー

Socket.IOを使用したシグナリングサーバーが以下の機能を提供します：

- ルーム管理
- WebRTC offer/answerの交換
- ICE candidateの交換
- ユーザーの参加/退出通知

## ブラウザ対応

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## ライセンス

MIT License

## 注意事項

- HTTPS環境での実行を推奨（WebRTCの要件）
- ファイアウォールやNAT環境での接続に制限がある場合があります
- プライバシー保護のため、カメラとマイクの許可が必要です
