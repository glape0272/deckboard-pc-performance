# PC Performance Meter for Deckboard

Node.jsの標準機能だけでPCの基本的な稼働状況を表示するDeckboard拡張機能

## MVP機能

- CPU全体使用率の定期表示
- 物理メモリ使用率の定期表示
- システム稼働時間の定期表示
- 1〜60秒の範囲で変更可能な更新間隔
- Windows、macOS、Linux対応

GPU、ディスク、ネットワーク、高負荷プロセスの取得はMVP対象外。OS固有のAPIや外部依存が必要になるため、基本メトリクスとは分離して追加予定

## 必要環境

- Deckboard
- Node.js 12以上

## セットアップ

```powershell
npm install
```

Deckboardへのインストール

```powershell
npm run install:deckboard
```

## 使い方

Deckboardのボタン設定から、次のいずれかを選択

- `CPU Usage`
- `Memory Usage`
- `System Uptime`

拡張機能設定の`Polling interval (seconds)`による更新間隔の変更。範囲外の入力値は1〜60秒へ補正され、不正な値には2秒を使用

## 表示値

| ボタン | 値 | 単位 | 補足 |
| --- | --- | --- | --- |
| CPU Usage | 全論理CPUの平均使用率 | `%` | 前回取得時点との差分から算出 |
| Memory Usage | 使用中の物理メモリ割合 | `%` | OSが報告する空きメモリを基に算出 |
| System Uptime | OSの稼働時間 | `h` | 説明欄に日・時・分を表示 |

## 開発用コマンド

```powershell
npm run check
npm run build
```

## 制約

- CPU使用率の初回値は拡張機能起動直後の短い計測区間を基に算出
- メモリ使用率はアプリ別ではなくシステム全体の値
- スリープや休止状態を稼働時間へ含めるかはOSの`uptime`実装に依存

## ライセンス

MIT
