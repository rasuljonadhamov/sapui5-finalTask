sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "sapui5finaltask/model/models"
], (UIComponent, JSONModel, models) => {
    "use strict";

    return UIComponent.extend("sapui5finaltask.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            UIComponent.prototype.init.apply(this, arguments);

            this.setModel(models.createDeviceModel(), "device");

            this.setModel(new JSONModel({
                layout: "OneColumn"
            }), "appView");

            this.getRouter().initialize();
        }
    });
});
