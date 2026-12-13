# さんすうラン
1ステージ・3ゲート。WebGLでは Three.js 0.182（MIT、dist/vendor/LICENSE）、非対応ブラウザは同じゲーム進行の Canvas 疑似3D。描画素材はコードによるオリジナル。外部API、分析、広告、課金、プレイデータの外部送信なし。
テスト: node tests/engine.test.mjs && node --check dist/game.mjs。
難易度はタブ内だけ、3連続正解で出題する答えの上限を1上げ、誤答時は1下げる（5〜10）。
