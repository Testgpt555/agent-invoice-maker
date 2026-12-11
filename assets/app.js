(function () {
  "use strict";

  var L = window.InvoiceLogic;

  var els = {
    fromName: document.getElementById("from-name"),
    fromDetails: document.getElementById("from-details"),
    invoiceNumber: document.getElementById("invoice-number"),
    invoiceDate: document.getElementById("invoice-date"),
    dueDate: document.getElementById("due-date"),
    clientName: document.getElementById("client-name"),
    clientDetails: document.getElementById("client-details"),
    itemsBody: document.getElementById("items-body"),
    taxRate: document.getElementById("tax-rate"),
    subtotal: document.getElementById("subtotal"),
    taxAmount: document.getElementById("tax-amount"),
    total: document.getElementById("total"),
    notes: document.getElementById("notes"),
    logoInput: document.getElementById("logo-input"),
    logoImg: document.getElementById("logo-img"),
    logoPlaceholder: document.getElementById("logo-placeholder"),
    btnRemoveLogo: document.getElementById("btn-remove-logo"),
    btnAddItem: document.getElementById("btn-add-item"),
    btnPrint: document.getElementById("btn-print"),
    btnSave: document.getElementById("btn-save"),
    btnLoad: document.getElementById("btn-load"),
    btnNew: document.getElementById("btn-new"),
    fileLoad: document.getElementById("file-load")
  };

  var logoDataUrl = "";

  function readItems() {
    var rows = els.itemsBody.querySelectorAll("tr");
    var items = [];
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      items.push({
        description: row.querySelector(".item-desc").value,
        qty: row.querySelector(".item-qty").value,
        unitPrice: row.querySelector(".item-price").value
      });
    }
    return items;
  }

  function updateRowAmount(row) {
    var qty = row.querySelector(".item-qty").value;
    var price = row.querySelector(".item-price").value;
    row.querySelector(".item-amount").textContent = L.formatMoney(L.lineAmount(qty, price));
  }

  function recalc() {
    var items = readItems();
    var totals = L.computeTotals(items, els.taxRate.value);
    els.subtotal.textContent = L.formatMoney(totals.subtotal);
    els.taxAmount.textContent = L.formatMoney(totals.tax);
    els.total.textContent = L.formatMoney(totals.total);
  }

  function makeItemRow(item) {
    var tr = document.createElement("tr");

    var tdDesc = document.createElement("td");
    var desc = document.createElement("input");
    desc.type = "text";
    desc.className = "item-desc";
    desc.placeholder = "Description";
    desc.value = item && item.description ? item.description : "";
    tdDesc.appendChild(desc);

    var tdQty = document.createElement("td");
    var qty = document.createElement("input");
    qty.type = "number";
    qty.min = "0";
    qty.step = "0.01";
    qty.className = "item-qty";
    qty.value = item && item.qty !== undefined ? item.qty : "1";
    tdQty.appendChild(qty);

    var tdPrice = document.createElement("td");
    var price = document.createElement("input");
    price.type = "number";
    price.min = "0";
    price.step = "0.01";
    price.className = "item-price";
    price.value = item && item.unitPrice !== undefined ? item.unitPrice : "0";
    tdPrice.appendChild(price);

    var tdAmount = document.createElement("td");
    tdAmount.className = "col-amount item-amount";
    tdAmount.textContent = "0.00";

    var tdActions = document.createElement("td");
    tdActions.className = "col-actions no-print";
    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-item";
    remove.setAttribute("aria-label", "Remove line item");
    remove.textContent = "\u00d7";
    remove.addEventListener("click", function () {
      tr.parentNode.removeChild(tr);
      recalc();
    });
    tdActions.appendChild(remove);

    tr.appendChild(tdDesc);
    tr.appendChild(tdQty);
    tr.appendChild(tdPrice);
    tr.appendChild(tdAmount);
    tr.appendChild(tdActions);

    qty.addEventListener("input", function () { updateRowAmount(tr); recalc(); });
    price.addEventListener("input", function () { updateRowAmount(tr); recalc(); });

    updateRowAmount(tr);
    return tr;
  }

  function addItem(item) {
    els.itemsBody.appendChild(makeItemRow(item));
    recalc();
  }

  function setLogo(dataUrl) {
    logoDataUrl = dataUrl || "";
    if (logoDataUrl) {
      els.logoImg.src = logoDataUrl;
      els.logoImg.hidden = false;
      els.logoPlaceholder.hidden = true;
      els.btnRemoveLogo.hidden = false;
    } else {
      els.logoImg.removeAttribute("src");
      els.logoImg.hidden = true;
      els.logoPlaceholder.hidden = false;
      els.btnRemoveLogo.hidden = true;
    }
  }

  function collectState() {
    return {
      version: 1,
      from: { name: els.fromName.value, details: els.fromDetails.value },
      client: { name: els.clientName.value, details: els.clientDetails.value },
      invoice: {
        number: els.invoiceNumber.value,
        date: els.invoiceDate.value,
        dueDate: els.dueDate.value
      },
      items: readItems(),
      taxRate: els.taxRate.value,
      notes: els.notes.value,
      logo: logoDataUrl
    };
  }

  function applyState(state) {
    if (!state || typeof state !== "object") return;
    var from = state.from || {};
    var client = state.client || {};
    var invoice = state.invoice || {};

    els.fromName.value = from.name || "";
    els.fromDetails.value = from.details || "";
    els.clientName.value = client.name || "";
    els.clientDetails.value = client.details || "";
    els.invoiceNumber.value = invoice.number || "";
    els.invoiceDate.value = invoice.date || "";
    els.dueDate.value = invoice.dueDate || "";
    els.taxRate.value = state.taxRate !== undefined ? state.taxRate : "0";
    els.notes.value = state.notes || "";

    els.itemsBody.innerHTML = "";
    var items = Array.isArray(state.items) ? state.items : [];
    if (items.length === 0) {
      addItem(null);
    } else {
      for (var i = 0; i < items.length; i++) addItem(items[i]);
    }

    setLogo(state.logo || "");
    recalc();
  }

  function newInvoice() {
    var previous = els.invoiceNumber.value;
    applyState({
      from: { name: els.fromName.value, details: els.fromDetails.value },
      client: { name: "", details: "" },
      invoice: {
        number: previous ? L.nextInvoiceNumber(previous) : "INV-0001",
        date: L.todayISO(),
        dueDate: ""
      },
      items: [{ description: "", qty: "1", unitPrice: "0" }],
      taxRate: "0",
      notes: "",
      logo: logoDataUrl
    });
  }

  function downloadJson() {
    var data = JSON.stringify(collectState(), null, 2);
    var blob = new Blob([data], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    var name = (els.invoiceNumber.value || "invoice").replace(/[^a-z0-9\-_]+/gi, "_");
    a.href = url;
    a.download = name + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function loadJsonFile(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var state = JSON.parse(String(reader.result));
        applyState(state);
      } catch (err) {
        alert("Could not read that JSON file: " + err.message);
      }
    };
    reader.readAsText(file);
  }

  function handleLogoFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      alert("Please choose an image file.");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { setLogo(String(reader.result)); };
    reader.readAsDataURL(file);
  }

  els.btnAddItem.addEventListener("click", function () { addItem(null); });
  els.taxRate.addEventListener("input", recalc);
  els.btnPrint.addEventListener("click", function () { window.print(); });
  els.btnSave.addEventListener("click", downloadJson);
  els.btnLoad.addEventListener("click", function () { els.fileLoad.click(); });
  els.fileLoad.addEventListener("change", function () {
    if (els.fileLoad.files && els.fileLoad.files[0]) loadJsonFile(els.fileLoad.files[0]);
    els.fileLoad.value = "";
  });
  els.btnNew.addEventListener("click", newInvoice);
  els.logoInput.addEventListener("change", function () {
    if (els.logoInput.files && els.logoInput.files[0]) handleLogoFile(els.logoInput.files[0]);
    els.logoInput.value = "";
  });
  els.btnRemoveLogo.addEventListener("click", function () { setLogo(""); });

  applyState({
    from: { name: "", details: "" },
    client: { name: "", details: "" },
    invoice: { number: "INV-0001", date: L.todayISO(), dueDate: "" },
    items: [{ description: "", qty: "1", unitPrice: "0" }],
    taxRate: "0",
    notes: "",
    logo: ""
  });
})();
