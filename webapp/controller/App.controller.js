sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("sapui5finaltask.controller.App", {
        onInit() {
            const oRouter = this.getOwnerComponent().getRouter();

            oRouter.attachBypassed(() => {
                oRouter.getTargets().display(["main", "notFound"]);
                this.getOwnerComponent().getModel("appView").setProperty("/layout", "TwoColumnsMidExpanded");
            });
        }
    });
});
