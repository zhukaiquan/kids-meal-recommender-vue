import { dispatchAction } from "./app-state.js";
import { loadState, saveState } from "./store.js";
import { bindApp } from "./ui.js";

const root = document.getElementById("appRoot");
const state = loadState();
bindApp(root, state, dispatchAction, saveState);
