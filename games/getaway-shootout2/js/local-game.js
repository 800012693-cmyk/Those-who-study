"use strict";
// Local Poki SDK stub and boot code for the self-hosted Getaway Shootout v1.2.3 build.
// The game calls the Poki bridge for loading/gameplay events and optional ads. Without
// the portal SDK these stubs answer every call so the game runs on any host.
(function () {
  const noop = function () {};
  let bridgeObject = null;

  window.PokiSDK = {
    init: function () { return Promise.resolve(); },
    commercialBreak: function () { return Promise.resolve(); },
    rewardedBreak: function () { return Promise.resolve(false); },
    shareableURL: function (data) {
      let url = window.location.href;
      try {
        if (data && data.url) url = new URL(data.url, window.location.href).href;
      } catch (error) {}
      return Promise.resolve(url);
    },
    isAdBlocked: function () { return true; },
    getLanguage: function () { return String(navigator.language || "en").split("-")[0]; },
    getURLParam: function (name) {
      try { return new URLSearchParams(window.location.search).get(name) || ""; } catch (error) { return ""; }
    },
    displayAd: noop,
    destroyAd: noop,
    setDebug: noop
  };

  const events = [
    "gameLoadingStart", "gameLoadingProgress", "gameLoadingFinished", "gameInteractive",
    "gameplayStart", "gameplayStop", "happyTime", "customEvent", "captureError",
    "logError", "roundStart", "roundEnd", "sendHighscore"
  ];
  for (const name of events) window.PokiSDK[name] = noop;

  function sendMessage(method, payload) {
    if (!bridgeObject || !window.unityGame) return;
    try {
      if (arguments.length > 1) window.unityGame.SendMessage(bridgeObject, method, payload);
      else window.unityGame.SendMessage(bridgeObject, method);
    } catch (error) {
      console.warn("Poki bridge message failed:", method, error);
    }
  }

  window.initPokiBridge = function (objectName) {
    bridgeObject = objectName;
    if (!window.unityGame) { setTimeout(function () { window.initPokiBridge(objectName); }, 100); return; }
    sendMessage("ready");
  };
  window.commercialBreak = function () {
    window.PokiSDK.commercialBreak().then(function () { sendMessage("commercialBreakCompleted"); });
  };
  window.rewardedBreak = function () {
    window.PokiSDK.rewardedBreak().then(function (result) { sendMessage("rewardedBreakCompleted", String(!!result)); });
  };
  window.shareableURL = function (data) {
    window.PokiSDK.shareableURL(data).then(function (url) {
      sendMessage("shareableURLResolved", url);
    }).catch(function () { sendMessage("shareableURLRejected"); });
  };

  window.addEventListener("DOMContentLoaded", function () {
    const canvas = document.getElementById("unity-canvas");
    const status = document.getElementById("status");
    const fail = function (message) {
      status.hidden = false;
      status.textContent = "Game failed to load: " + message + ". Reload the page to try again.";
    };

    window.PokiSDK.gameLoadingStart();
    createUnityInstance(canvas, {
      dataUrl: "Build/323862927f75a9b36201c486bc3975d5.data",
      frameworkUrl: "Build/d87e5c1d03a9ad33870e7f18e60cc207.js",
      codeUrl: "Build/078579ebdbd7e90539ba3ce278785287.wasm",
      streamingAssetsUrl: "StreamingAssets",
      companyName: "New Eich Games",
      productName: "Getaway Shootout",
      productVersion: "1.2.3"
    }, function (progress) {
      const pct = Math.round(progress * 100);
      status.textContent = pct < 100 ? "Loading game… " + pct + "%" : "";
      status.hidden = progress >= 1;
    }).then(function (instance) {
      window.unityGame = instance;
      window.PokiSDK.gameLoadingFinished();
      if (bridgeObject) sendMessage("ready");
    }).catch(function (error) {
      console.error(error);
      fail(error && error.message ? error.message : String(error));
    });

    document.getElementById("fullscreen").addEventListener("click", function () {
      if (window.unityGame) window.unityGame.SetFullscreen(1);
    });
  });
})();
