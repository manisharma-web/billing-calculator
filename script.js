let items = [];

const calcForm = document.getElementById("calcForm");
const billBody = document.getElementById("billBody");
const totalItemsEl = document.getElementById("totalItems");
const subTotalEl = document.getElementById("subTotal");
const discountInput = document.getElementById("discountInput");
const gstInput = document.getElementById("gstInput");
const discShowEl = document.getElementById("discShow");
const gstShowEl = document.getElementById("gstShow");
const discountAmountEl = document.getElementById("discountAmount");
const gstAmountEl = document.getElementById("gstAmount");
const grandTotalEl = document.getElementById("grandTotal");
const billDateInput = document.getElementById("billDate");

// Set today's date automatically
billDateInput.valueAsDate = new Date();

// 1. Add Item
calcForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("itemName").value.trim();
    const price = parseFloat(document.getElementById("itemPrice").value);
    const qty = parseFloat(document.getElementById("itemQty").value);

    if (!name || price <= 0 || qty <= 0) return;

    items.push({ name, price, qty, total: price * qty });
    updateBill();
    calcForm.reset();
    document.getElementById("itemName").focus();
});

discountInput.addEventListener("input", updateBill);
gstInput.addEventListener("input", updateBill);

// 2. Update Bill & Calculations
function updateBill() {
    billBody.innerHTML = "";
    let subTotal = 0;

    items.forEach((item, index) => {
        subTotal += item.total;
        const row = `
            <tr>
                <td>${index + 1}</td>
                <td>${item.name}</td>
                <td>₹ ${item.price.toFixed(2)}</td>
                <td>${item.qty}</td>
                <td><strong>₹ ${item.total.toFixed(2)}</strong></td>
                <td class="no-print"><button class="btn-del" onclick="deleteItem(${index})">X</button></td>
            </tr>
        `;
        billBody.insertAdjacentHTML("beforeend", row);
    });

    const discountPercent = parseFloat(discountInput.value) || 0;
    const gstPercent = parseFloat(gstInput.value) || 0;

    const discountAmt = (subTotal * discountPercent) / 100;
    const afterDiscount = subTotal - discountAmt;
    const gstAmt = (afterDiscount * gstPercent) / 100;
    const finalTotal = afterDiscount + gstAmt;

    totalItemsEl.textContent = items.length;
    subTotalEl.textContent = subTotal.toFixed(2);
    discShowEl.textContent = discountPercent;
    gstShowEl.textContent = gstPercent;
    discountAmountEl.textContent = discountAmt.toFixed(2);
    gstAmountEl.textContent = gstAmt.toFixed(2);
    grandTotalEl.textContent = finalTotal.toFixed(2);
}

// 3. Delete Item
function deleteItem(index) {
    items.splice(index, 1);
    updateBill();
}

// 4. Reset All
document.getElementById("clearAllBtn").addEventListener("click", function () {
    items = [];
    document.getElementById("customerName").value = "";
    discountInput.value = 0;
    gstInput.value = 0;
    updateBill();
});

// 5. Print / PDF
document.getElementById("printBtn").addEventListener("click", function () {
    if (items.length === 0) {
        alert("Print karne ke liye pehle kam se kam ek saman add karein!");
        return;
    }
    window.print();
});

// 6. Share on WhatsApp
document.getElementById("whatsappBtn").addEventListener("click", function () {
    if (items.length === 0) {
        alert("WhatsApp par bhejne ke liye pehle saman add karein!");
        return;
    }

    const shop = document.getElementById("shopName").value;
    const customer = document.getElementById("customerName").value || "Valued Customer";
    const date = billDateInput.value;

    let message = `*🧾 ${shop}*%0A`;
    message += `Customer: ${customer}%0ADate: ${date}%0A--------------------%0A`;

    items.forEach((item, i) => {
        message += `${i + 1}. ${item.name} (${item.qty} × ₹${item.price}) = *₹${item.total.toFixed(2)}*%0A`;
    });

    message += `--------------------%0A`;
    message += `Subtotal: ₹${subTotalEl.textContent}%0A`;
    message += `Discount (${discountInput.value || 0}%): -₹${discountAmountEl.textContent}%0A`;
    message += `GST (${gstInput.value || 0}%): +₹${gstAmountEl.textContent}%0A`;
    message += `*Final Total: ₹${grandTotalEl.textContent}*`;

    window.open(`https://wa.me{message}`, "_blank");
});

// 7. Quick Math Calculator
const mathDisplay = document.getElementById("mathDisplay");

function appendMath(val) {
    mathDisplay.value += val;
}

function clearMath() {
    mathDisplay.value = "";
}

function backspaceMath() {
    mathDisplay.value = mathDisplay.value.slice(0, -1);
}

function calculateMath() {
    try {
        if (mathDisplay.value.trim() === "") return;
        mathDisplay.value = Function('"use strict";return (' + mathDisplay.value + ')')();
    } catch {
        mathDisplay.value = "Error";
    }
}
