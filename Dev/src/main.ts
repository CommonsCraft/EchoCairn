// @module: echocairn.styles.main
// @purpose: Mounts EchoCairn application and registers the offline PWA service worker.
// @depends-on: core/pwaRegister, features/game/gameUi, styles/main.css
// @exports: none

import { registerServiceWorker } from "./core/pwaRegister";
import { mountEchoCairnApp } from "./features/game/gameUi";
import "./styles/main.css";

const root = document.getElementById("app");
if (root) {
  mountEchoCairnApp(root);
}
registerServiceWorker();
