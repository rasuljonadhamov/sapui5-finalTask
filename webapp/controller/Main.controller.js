sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, JSONModel, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("sapui5finaltask.controller.Main", {
        onInit() {
            this.getView().setModel(new JSONModel({
                title: ""
            }), "mainView");

            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("main").attachPatternMatched(this._onMainMatched, this);
            oRouter.getRoute("detail").attachPatternMatched(this._onDetailMatched, this);
            oRouter.getRoute("create").attachPatternMatched(this._onCreateMatched, this);
        },

        _onMainMatched() {
            this.getOwnerComponent().getModel("appView").setProperty("/layout", "OneColumn");
            this._sSelectedId = null;
            this.byId("productList").removeSelections(true);
        },

        _onDetailMatched(oEvent) {
            this._sSelectedId = oEvent.getParameter("arguments").productId;
            this._selectCurrentItem();
        },

        _onCreateMatched() {
            this._sSelectedId = null;
            this.byId("productList").removeSelections(true);
        },

        _selectCurrentItem() {
            const oList = this.byId("productList");
            const oItem = oList.getItems().find((oListItem) => {
                return oListItem.getBindingContext().getProperty("ID") === this._sSelectedId;
            });

            if (oItem) {
                oList.setSelectedItem(oItem);
            } else {
                oList.removeSelections(true);
            }
        },

        onUpdateFinished(oEvent) {
            const iTotal = oEvent.getParameter("total");
            const oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

            this.getView().getModel("mainView").setProperty("/title", oBundle.getText("listTitle", [iTotal]));
            this._selectCurrentItem();
        },

        onFilter() {
            const sQuery = this.byId("searchField").getValue().trim();
            const aCategories = this.byId("categoryFilter").getSelectedKeys();
            const aFilters = [];

            if (sQuery) {
                aFilters.push(new Filter("Name", FilterOperator.Contains, sQuery));
            }

            if (aCategories.length > 0) {
                aFilters.push(new Filter({
                    filters: aCategories.map((sCategory) => new Filter("Category", FilterOperator.EQ, sCategory)),
                    and: false
                }));
            }

            this.byId("productList").getBinding("items").filter(aFilters, "Application");
        },

        onSelectionChange(oEvent) {
            const oItem = oEvent.getParameter("listItem");
            const sId = oItem.getBindingContext().getProperty("ID");

            this.getOwnerComponent().getRouter().navTo("detail", {
                productId: sId
            });
        },

        onCreate() {
            this.getOwnerComponent().getRouter().navTo("create");
        }
    });
});
