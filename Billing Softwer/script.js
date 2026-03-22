// Grocery Shop Billing System

let billItems = [];

// DOM Elements
const itemForm = document.getElementById('itemForm');
const itemNameInput = document.getElementById('itemName');
const itemPriceInput = document.getElementById('itemPrice');
const itemQtyInput = document.getElementById('itemQty');
const billItemsTable = document.getElementById('billItems');
const subtotalEl = document.getElementById('subtotal');
const discountInput = document.getElementById('discountInput');
const discountAmountEl = document.getElementById('discountAmount');
const taxInput = document.getElementById('taxInput');
const taxAmountEl = document.getElementById('taxAmount');
const totalAmountEl = document.getElementById('totalAmount');
const generateBillBtn = document.getElementById('generateBillBtn');
const printBtn = document.getElementById('printBtn');
const clearBtn = document.getElementById('clearBtn');
const modal = document.getElementById('billModal');
const billDisplay = document.getElementById('billDisplay');
const closeBtn = document.querySelector('.close');
const closeModalBtn = document.getElementById('closeModalBtn');
const printModalBtn = document.getElementById('printModalBtn');

// Event Listeners
itemForm.addEventListener('submit', addItem);
discountInput.addEventListener('change', updateCalculations);
taxInput.addEventListener('change', updateCalculations);
generateBillBtn.addEventListener('click', generateBill);
printBtn.addEventListener('click', printBill);
clearBtn.addEventListener('click', clearBill);
closeBtn.addEventListener('click', closeModal);
closeModalBtn.addEventListener('click', closeModal);
printModalBtn.addEventListener('click', printBillModal);

// Add Item to Bill
function addItem(e) {
    e.preventDefault();

    const itemName = itemNameInput.value.trim();
    const itemPrice = parseFloat(itemPriceInput.value);
    const itemQty = parseFloat(itemQtyInput.value);

    if (!itemName || itemPrice <= 0 || itemQty <= 0) {
        alert('Please enter valid item details');
        return;
    }

    // Check if item already exists
    const existingItem = billItems.find(item => item.name.toLowerCase() === itemName.toLowerCase());
    
    if (existingItem) {
        existingItem.quantity += itemQty;
    } else {
        billItems.push({
            id: Date.now(),
            name: itemName,
            price: itemPrice,
            quantity: itemQty
        });
    }

    // Clear form
    itemForm.reset();
    itemQtyInput.value = '1';
    itemNameInput.focus();

    // Update display
    updateBillDisplay();
}

// Update Bill Display
function updateBillDisplay() {
    if (billItems.length === 0) {
        billItemsTable.innerHTML = '<tr class="empty-row"><td colspan="5">No items added yet</td></tr>';
    } else {
        billItemsTable.innerHTML = billItems.map(item => `
            <tr>
                <td>${item.name}</td>
                <td>₹${item.price.toFixed(2)}</td>
                <td><input type="number" class="qty-input" data-id="${item.id}" value="${item.quantity}" step="0.01" min="0.01"></td>
                <td>₹${(item.price * item.quantity).toFixed(2)}</td>
                <td><button class="delete-btn" onclick="deleteItem(${item.id})">Delete</button></td>
            </tr>
        `).join('');

        // Add event listeners to quantity inputs
        document.querySelectorAll('.qty-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const id = parseInt(e.target.dataset.id);
                const newQty = parseFloat(e.target.value);
                
                if (newQty <= 0) {
                    deleteItem(id);
                } else {
                    const item = billItems.find(item => item.id === id);
                    if (item) {
                        item.quantity = newQty;
                        updateCalculations();
                    }
                }
            });
        });
    }

    updateCalculations();
}

// Delete Item
function deleteItem(id) {
    billItems = billItems.filter(item => item.id !== id);
    updateBillDisplay();
}

// Update Calculations
function updateCalculations() {
    const subtotal = billItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = (subtotal * parseFloat(discountInput.value || 0)) / 100;
    const tax = ((subtotal - discount) * parseFloat(taxInput.value || 0)) / 100;
    const total = (subtotal - discount + tax);

    subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
    discountAmountEl.textContent = `₹${discount.toFixed(2)}`;
    taxAmountEl.textContent = `₹${tax.toFixed(2)}`;
    totalAmountEl.textContent = `₹${total.toFixed(2)}`;
}

// Generate Bill
function generateBill() {
    if (billItems.length === 0) {
        alert('Please add items to the bill');
        return;
    }

    const subtotal = billItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discountPercent = parseFloat(discountInput.value || 0);
    const taxPercent = parseFloat(taxInput.value || 0);
    const discount = (subtotal * discountPercent) / 100;
    const tax = ((subtotal - discount) * taxPercent) / 100;
    const total = (subtotal - discount + tax);

    const now = new Date();
    const billDate = now.toLocaleString();
    const billNumber = Math.floor(Math.random() * 100000);

    let billHTML = `
        <div class="bill-header">
            <div class="bill-title">GROCERY SHOP BILL</div>
            <div class="bill-date">Bill #${billNumber} | ${billDate}</div>
        </div>
        <div class="bill-items">
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="border-bottom: 2px solid #333;">
                        <th style="text-align: left; padding: 10px 0;">Item</th>
                        <th style="text-align: right; padding: 10px 0;">Price</th>
                        <th style="text-align: right; padding: 10px 0;">Qty</th>
                        <th style="text-align: right; padding: 10px 0;">Total</th>
                    </tr>
                </thead>
                <tbody>
    `;

    billItems.forEach(item => {
        const itemTotal = (item.price * item.quantity).toFixed(2);
        billHTML += `
            <tr style="border-bottom: 1px solid #e9ecef; padding: 8px 0;">
                <td style="padding: 8px 0;">${item.name}</td>
                <td style="text-align: right; padding: 8px 0;">₹${item.price.toFixed(2)}</td>
                <td style="text-align: right; padding: 8px 0;">${item.quantity.toFixed(2)}</td>
                <td style="text-align: right; padding: 8px 0; font-weight: 600;">₹${itemTotal}</td>
            </tr>
        `;
    });

    billHTML += `
                </tbody>
            </table>
        </div>
        <div class="bill-totals">
            <div class="bill-total-row">
                <span>Subtotal:</span>
                <span>₹${subtotal.toFixed(2)}</span>
            </div>
    `;

    if (discountPercent > 0) {
        billHTML += `
            <div class="bill-total-row">
                <span>Discount (${discountPercent}%):</span>
                <span>-₹${discount.toFixed(2)}</span>
            </div>
        `;
    }

    if (taxPercent > 0) {
        billHTML += `
            <div class="bill-total-row">
                <span>Tax (${taxPercent}%):</span>
                <span>+₹${tax.toFixed(2)}</span>
            </div>
        `;
    }

    billHTML += `
            <div class="bill-total-row grand-total">
                <span>Total Amount:</span>
                <span>₹${total.toFixed(2)}</span>
            </div>
        </div>
        <div style="text-align: center; margin-top: 30px; color: #666; font-size: 0.9em;">
            <p>Thank you for your purchase!</p>
            <p>Please visit again</p>
        </div>
    `;

    billDisplay.innerHTML = billHTML;
    modal.style.display = 'block';
}

// Close Modal
function closeModal() {
    modal.style.display = 'none';
}

// Print Bill
function printBill() {
    if (billItems.length === 0) {
        alert('Please add items to the bill');
        return;
    }
    generateBill();
    setTimeout(() => {
        printBillModal();
    }, 200);
}

// Print Bill Modal
function printBillModal() {
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>Print Bill</title>');
    printWindow.document.write(`
        <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .bill-header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
            .bill-title { font-size: 20px; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background-color: #f2f2f2; font-weight: bold; }
            .bill-totals { margin-top: 20px; }
            .total-row { display: flex; justify-content: space-between; padding: 8px 0; }
            .grand-total { font-weight: bold; font-size: 16px; margin-top: 10px; }
            .thank-you { text-align: center; margin-top: 30px; }
        </style>
    `);
    printWindow.document.write('</head><body>');
    printWindow.document.write(billDisplay.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
}

// Clear Bill
function clearBill() {
    if (billItems.length === 0) {
        alert('Bill is already empty');
        return;
    }

    if (confirm('Are you sure you want to clear the entire bill?')) {
        billItems = [];
        discountInput.value = '0';
        taxInput.value = '5';
        updateBillDisplay();
    }
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

// Initialize with sample data (optional)
function initializeSampleData() {
    billItems = [
        { id: 1, name: 'Milk (1L)', price: 50, quantity: 1 },
        { id: 2, name: 'Bread', price: 30, quantity: 2 },
        { id: 3, name: 'Eggs (Dozen)', price: 80, quantity: 1 }
    ];
    taxInput.value = 5;
    updateBillDisplay();
}

// Uncomment the line below to initialize with sample data on page load
// initializeSampleData();
