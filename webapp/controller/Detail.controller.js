sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/library"
], (Controller, JSONModel, MessageToast, MessageBox, coreLibrary) => {
    "use strict";

    const ValueState = coreLibrary.ValueState;

    return Controller.extend("sapui5finaltask.controller.Detail", {
        onInit() {
            this.getView().setModel(new JSONModel({
                editMode: false,
                isNew: false,
                busy: false
            }), "detailView");

            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("detail").attachPatternMatched(this._onDetailMatched, this);
            oRouter.getRoute("create").attachPatternMatched(this._onCreateMatched, this);
            oRouter.getRoute("main").attachPatternMatched(this._discardChanges, this);
        },

        _onDetailMatched(oEvent) {
            const sId = oEvent.getParameter("arguments").productId;
            const oModel = this.getView().getModel();

            this._discardChanges();
            this._setMode(false, false);
            this._showMidColumn();

            oModel.metadataLoaded().then(() => {
                const sPath = oModel.createKey("/Products", {
                    ID: sId
                });

                this.getView().bindElement({
                    path: sPath,
                    events: {
                        change: this._onBindingChange.bind(this),
                        dataRequested: () => this._setBusy(true),
                        dataReceived: () => this._setBusy(false)
                    }
                });
            });
        },

        _onCreateMatched() {
            const oModel = this.getView().getModel();

            this._discardChanges();
            this._setMode(true, true);
            this._showMidColumn();

            oModel.metadataLoaded().then(() => {
                this._oNewContext = oModel.createEntry("/Products", {
                    properties: {
                        ID: String(Date.now()),
                        Name: "",
                        Description: "",
                        Category: "",
                        Supplier: "",
                        Price: "",
                        Currency: "USD"
                    }
                });

                this.getView().unbindElement();
                this.getView().setBindingContext(this._oNewContext);
            });
        },

        _onBindingChange() {
            const oElementBinding = this.getView().getElementBinding();

            if (oElementBinding && !oElementBinding.getBoundContext()) {
                this.getOwnerComponent().getRouter().getTargets().display("notFound");
            }
        },

        onEdit() {
            this._setMode(true, false);
        },

        onDelete() {
            const sName = this.getView().getBindingContext().getProperty("Name");

            MessageBox.confirm(this._getText("deleteConfirm", [sName]), {
                onClose: (sAction) => {
                    if (sAction === MessageBox.Action.OK) {
                        this._deleteProduct();
                    }
                }
            });
        },

        _deleteProduct() {
            const oModel = this.getView().getModel();
            const sPath = this.getView().getBindingContext().getPath();

            this._setBusy(true);
            oModel.remove(sPath, {
                success: () => {
                    this._setBusy(false);
                    MessageToast.show(this._getText("deleteSuccess"));
                    this.getOwnerComponent().getRouter().navTo("main", {}, true);
                },
                error: () => {
                    this._setBusy(false);
                    MessageBox.error(this._getText("deleteError"));
                }
            });
        },

        onToggleFullScreen() {
            const oAppModel = this.getOwnerComponent().getModel("appView");
            const bFullScreen = oAppModel.getProperty("/layout") === "MidColumnFullScreen";

            oAppModel.setProperty("/layout", bFullScreen ? "TwoColumnsMidExpanded" : "MidColumnFullScreen");
        },

        onClose() {
            this.getOwnerComponent().getRouter().navTo("main");
        },

        onSave() {
            const oModel = this.getView().getModel();
            const bNew = this.getView().getModel("detailView").getProperty("/isNew");

            if (!this._validate()) {
                MessageToast.show(this._getText("validationError"));
                return;
            }

            if (!oModel.hasPendingChanges()) {
                this._setMode(false, false);
                return;
            }

            const sId = this.getView().getBindingContext().getProperty("ID");

            this._setBusy(true);
            oModel.submitChanges({
                success: (oData) => {
                    this._setBusy(false);

                    if (this._hasErrors(oData)) {
                        MessageBox.error(this._getText("saveError"));
                        return;
                    }

                    MessageToast.show(this._getText(bNew ? "createSuccess" : "saveSuccess"));

                    if (bNew) {
                        this._oNewContext = null;
                        this.getOwnerComponent().getRouter().navTo("detail", {
                            productId: sId
                        }, true);
                    } else {
                        this._setMode(false, false);
                    }
                },
                error: () => {
                    this._setBusy(false);
                    MessageBox.error(this._getText("saveError"));
                }
            });
        },

        onCancel() {
            const bNew = this.getView().getModel("detailView").getProperty("/isNew");

            this._discardChanges();

            if (bNew) {
                this.getOwnerComponent().getRouter().navTo("main", {}, true);
            } else {
                this._setMode(false, false);
            }
        },

        onFieldChange(oEvent) {
            oEvent.getSource().setValueState(ValueState.None);
        },

        _validate() {
            const oNameInput = this.byId("nameInput");
            const oPriceInput = this.byId("priceInput");
            const sPrice = oPriceInput.getValue();
            let bValid = true;

            if (!oNameInput.getValue().trim()) {
                oNameInput.setValueState(ValueState.Error);
                oNameInput.setValueStateText(this._getText("nameRequired"));
                bValid = false;
            }

            if (sPrice === "" || isNaN(sPrice) || Number(sPrice) < 0) {
                oPriceInput.setValueState(ValueState.Error);
                oPriceInput.setValueStateText(this._getText("priceInvalid"));
                bValid = false;
            }

            return bValid;
        },

        _discardChanges() {
            const oModel = this.getView().getModel();

            if (this._oNewContext) {
                oModel.deleteCreatedEntry(this._oNewContext);
                this._oNewContext = null;
            }

            if (oModel.hasPendingChanges()) {
                oModel.resetChanges();
            }

            this._clearValueStates();
        },

        _clearValueStates() {
            this.byId("nameInput").setValueState(ValueState.None);
            this.byId("priceInput").setValueState(ValueState.None);
        },

        _hasErrors(oData) {
            const aResponses = (oData && oData.__batchResponses) || [];

            return aResponses.some((oResponse) => {
                return oResponse.response && Number(oResponse.response.statusCode) >= 400;
            });
        },

        _setMode(bEditMode, bNew) {
            const oViewModel = this.getView().getModel("detailView");

            oViewModel.setProperty("/editMode", bEditMode);
            oViewModel.setProperty("/isNew", bNew);
        },

        _setBusy(bBusy) {
            this.getView().getModel("detailView").setProperty("/busy", bBusy);
        },

        _showMidColumn() {
            const oAppModel = this.getOwnerComponent().getModel("appView");

            if (oAppModel.getProperty("/layout") === "OneColumn") {
                oAppModel.setProperty("/layout", "TwoColumnsMidExpanded");
            }
        },

        _getText(sKey, aArgs) {
            return this.getOwnerComponent().getModel("i18n").getResourceBundle().getText(sKey, aArgs);
        }
    });
});
