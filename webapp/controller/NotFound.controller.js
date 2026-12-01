sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("sapui5finaltask.controller.NotFound", {
        onClose() {
            this.getOwnerComponent().getRouter().navTo("main");
        }
    });
});
