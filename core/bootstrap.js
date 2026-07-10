/**
 * RIGO SCIENCE PLATFORM - bootstrap.js
 */
"use strict";

window.addEventListener("DOMContentLoaded", function() {
    console.log("");
    console.log("====================================");
    console.log("RIGO SCIENCE PLATFORM");
    console.log("Engineering Build 0.0.1");
    console.log("====================================");
    console.log("");
    window.kernel = new RSPKernel();
    window.kernel.start();
});