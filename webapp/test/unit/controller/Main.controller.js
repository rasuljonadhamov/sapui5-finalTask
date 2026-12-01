/*global QUnit*/

sap.ui.define([
	"sapui5finaltask/controller/Main.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Main Controller");

	QUnit.test("I should be able to create the Main controller", function (assert) {
		var oMainController = new Controller();
		assert.ok(oMainController);
	});

});
