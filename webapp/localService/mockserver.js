sap.ui.define([
    "sap/ui/core/util/MockServer"
], (MockServer) => {
    "use strict";

    return {
        init() {
            const oMockServer = new MockServer({
                rootUri: "/sap/opu/odata/sap/ZPRODUCTS_SRV/"
            });

            MockServer.config({
                autoRespond: true,
                autoRespondAfter: 300
            });

            oMockServer.simulate(sap.ui.require.toUrl("sapui5finaltask/localService/metadata.xml"), {
                sMockdataBaseUrl: sap.ui.require.toUrl("sapui5finaltask/localService/mockdata"),
                bGenerateMissingMockData: false
            });

            oMockServer.start();
        }
    };
});
