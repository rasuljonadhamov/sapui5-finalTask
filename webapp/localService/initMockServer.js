sap.ui.define([
    "sapui5finaltask/localService/mockserver"
], (mockserver) => {
    "use strict";

    mockserver.init();

    sap.ui.require(["sap/ui/core/ComponentSupport"]);
});
