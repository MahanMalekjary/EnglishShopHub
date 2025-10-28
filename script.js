document.addEventListener("DOMContentLoaded", () => {
  if (!localStorage.getItem("products")) {
    localStorage.setItem("products", JSON.stringify([]));
  }
  loadCustomers();
  loadProducts();
  loadTodos();
  loadHistory()
});

// برآورد هزینه
function calcCableCost() {
  let total = 0;
  for (let i = 1; i <= 14; i++) {
    total += Number(document.getElementById(`cost${i}`).value) || 0;
  }
  let suggestedPrice = total + total * 0.25;
  let profit = suggestedPrice - total;
  document.getElementById("result").innerText = `Cost: ${total} | Suggested Price: ${suggestedPrice} | Profit: ${profit}`;
}

// مشتری‌ها
function addCustomer() {
  let c = {
    name: document.getElementById("customerFullName").value,
    type: document.getElementById("customerType").value,
    phone: document.getElementById("customerPhone").value,
    address: document.getElementById("customerAddress").value,
    debt: document.getElementById("customerDebt").value
  };
  if (!c.name) {
    alert("Please enter a name");
    return;
  }
  let customers = JSON.parse(localStorage.getItem("customers") || "[]");
  customers.push(c);
  localStorage.setItem("customers", JSON.stringify(customers));
  loadCustomers();
  document.getElementById("customerFullName").value = "";
  document.getElementById("customerType").value = "خریدار";
  document.getElementById("customerPhone").value = "";
  document.getElementById("customerAddress").value = "";
  document.getElementById("customerDebt").value = "";
}

function loadCustomers() {
  let list = document.getElementById("customerList");
  list.innerHTML = "";
  let customers = JSON.parse(localStorage.getItem("customers") || "[]");
  customers.forEach((c, i) => {
    let li = document.createElement("li");
    li.className = "card";
    li.innerHTML = `
      <p><strong>نام: </strong> ${c.name}</p>
      <p><strong>نوع: </strong> ${c.type}</p>
      <p><strong>شماره تماس: </strong> ${c.phone}</p>
      <p><strong>آدرس: </strong> ${c.address}</p>
      <p><strong>بدهی: </strong> ${c.debt} تومان</p>
      <button style="background: #c62828;" onclick="deleteCustomer(${i})">❌</button>
    `;
    list.appendChild(li);
  });
}

function deleteCustomer(i) {
  let customers = JSON.parse(localStorage.getItem("customers") || "[]");
  customers.splice(i, 1);
  localStorage.setItem("customers", JSON.stringify(customers));
  loadCustomers();
}

document.getElementById("addCustomerBtn").addEventListener("click", addCustomer);

// انبار
function addProduct() {
  let p = {
    name: productName.value,
    count: Number(productCount.value),
    price: Number(productPrice.value)
  };
  let products = JSON.parse(localStorage.getItem("products") || "[]");
  products.push(p);
  localStorage.setItem("products", JSON.stringify(products));
  loadProducts();
}

function loadProducts() {
  let list = document.getElementById("productList");
  list.innerHTML = "";
  let products = JSON.parse(localStorage.getItem("products") || "[]");
  products.forEach((p, i) => {
    let li = document.createElement("li");
    li.className = "card";
    li.innerHTML = `
      <p><strong>نام کالا: </strong> ${p.name}</p>
      <p><strong>تعداد: </strong> ${p.count}</p>
      <p><strong>قیمت خرید: </strong> ${p.price} تومان</p>
      <button style="background: #c62828; onclick="deleteProduct(${i})">❌ حذف</button>
    `;
    list.appendChild(li);
  });
}

function deleteProduct(i) {
  let products = JSON.parse(localStorage.getItem("products") || "[]");
  products.splice(i, 1);
  localStorage.setItem("products", JSON.stringify(products));
  loadProducts();
}

// تودو لیست
function addTodo() {
  let t = { task: todoTask.value, date: todoDate.value };
  let todos = JSON.parse(localStorage.getItem("todos") || "[]");
  todos.push(t);
  localStorage.setItem("todos", JSON.stringify(todos));
  loadTodos();
}

function loadTodos() {
  let list = document.getElementById("todoList");
  list.innerHTML = "";
  let todos = JSON.parse(localStorage.getItem("todos") || "[]");
  todos.forEach((t, i) => {
    let li = document.createElement("li");
    li.className = "card";
    li.innerHTML = `
      <p><strong>کار: </strong> ${t.task}</p>
      <p><strong>تاریخ: </strong> ${t.date}</p>
      <button class="todoButton" onclick="deleteTodo(${i})">انجام شد</button>
    `;
    list.appendChild(li);
  });
}

function deleteTodo(i) {
  let todos = JSON.parse(localStorage.getItem("todos") || "[]");
  todos.splice(i, 1);
  localStorage.setItem("todos", JSON.stringify(todos));
  loadTodos();
}

// فاکتور
function addInvoiceRow() {
  let products = JSON.parse(localStorage.getItem("products") || "[]");
  let options = products.map(p => `<option value="${p.name}">${p.name}</option>`).join('');
  let tr = document.createElement("tr");
  tr.innerHTML = `
    <td><select>${options}</select></td>
    <td><input type="number" min="1" value="1"></td>
    <td><input type="number" min="0" value="0"></td>
    <td>0</td>
    <td style="border:none !important;"><button class="remove-btn" onclick="this.parentElement.parentElement.remove(); calcInvoice()"><iconify-icon icon="carbon:close-filled" width="24" height="24"></iconify-icon></button></td>
  `;
  invoiceTable.tBodies[0].appendChild(tr);
  calcInvoice();
}

function calcInvoice() {
  let total = 0, profit = 0;
  let products = JSON.parse(localStorage.getItem("products") || "[]");
  invoiceTable.querySelectorAll("tbody tr").forEach(row => {
    let name = row.cells[0].querySelector("select").value;
    let count = +row.cells[1].querySelector("input").value;
    let sellPrice = +row.cells[2].querySelector("input").value;
    let buyPrice = products.find(p => p.name === name)?.price || 0;
    let totalRow = count * sellPrice;
    row.cells[3].innerText = totalRow;
    total += totalRow;
    profit += (sellPrice - buyPrice) * count;
  });
  totalAmount.innerText = `Total: ${total} Toman`;
  totalProfit.innerText = `Profit: ${profit} Toman`;
}

function finalizeInvoice() {
  let products = JSON.parse(localStorage.getItem("products") || "[]");
  invoiceTable.querySelectorAll("tbody tr").forEach(row => {
    let name = row.cells[0].querySelector("select").value;
    let count = +row.cells[1].querySelector("input").value;
    let p = products.find(p => p.name === name);
    p.count -= count;
  });
  localStorage.setItem("products", JSON.stringify(products));
  alert("Invoice recorded and inventory updated.");
  loadProducts();

  // ✅ calculate invoice total
  let total = 0;
  invoiceTable.querySelectorAll("tbody tr").forEach(row => {
    const count = +row.cells[1].querySelector("input").value;
    const price = +row.cells[2].querySelector("input").value;
    total += count * price;
  });

  // ✅ add invoice amount to customer's debt
  let customers = JSON.parse(localStorage.getItem("customers") || "[]");
  let customer = customers.find(c => c.name === document.getElementById("buyerName").value);
  if (customer) {
    customer.debt = Number(customer.debt || 0) + total;
    localStorage.setItem("customers", JSON.stringify(customers));
    loadCustomers();
  }

  invoiceTable.tBodies[0].innerHTML = "";
  totalAmount.innerText = "";
  totalProfit.innerText = "";
}
async function downloadInvoicePDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  // load font (kept, even if English; harmless)
  const fontUrl = "https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/fonts/ttf/Vazirmatn-Regular.ttf";
  const fontRes = await fetch(fontUrl);
  const fontData = await fontRes.arrayBuffer();
  const fontBase64 = btoa(String.fromCharCode(...new Uint8Array(fontData)));
  doc.addFileToVFS("Vazirmatn.ttf", fontBase64);
  doc.addFont("Vazirmatn.ttf", "Vazir", "normal");
  doc.setFont("Vazir");

  // load logo
  const imageBlob = await fetch("Image.png").then(r => r.blob());
  const reader = new FileReader();
  reader.readAsDataURL(imageBlob);

  // after image loaded
  reader.onloadend = () => {
    const imgBase64 = reader.result;
    const imgWidth = 40;
    const imgX = (210 - imgWidth) / 2;

    doc.addImage(imgBase64, 'PNG', imgX, 10, imgWidth, 40);
    doc.setFontSize(16);
    doc.text("Sales Invoice", 105, 40, { align: "center" });

    // continue invoice content
    drawInvoiceContent(doc);
  };
}


function drawInvoiceContent(doc) {
  const date = new Date().toLocaleDateString("en-GB");
  const invoiceNumber = Math.floor(10000 + Math.random() * 90000);
  const buyerName = document.getElementById("buyerName").value || "Unnamed";
  const buyerPhone = document.getElementById("buyerPhone").value || "-";
  const buyerAddress = document.getElementById("buyerAddress").value || "-";

  doc.setFontSize(11);
  // LTR / left-aligned info
  doc.text(`Buyer: ${buyerName}`, 10, 65, { align: "left" });
  doc.text(`Buyer Address: ${buyerAddress}`, 10, 72, { align: "left" });
  doc.text(`Buyer Phone: ${buyerPhone}`, 10, 79, { align: "left" });

  doc.text(`Seller: RAMCO`, 10, 86, { align: "left" });
  doc.text(`Address: Tehran`, 10, 93, { align: "left" });
  doc.text(`Phone: 09352999237`, 10, 100, { align: "left" });
  doc.text(`Date: ${date}`, 10, 107, { align: "left" });
  doc.text(`Invoice No: ${invoiceNumber}`, 10, 114, { align: "left" });

  const rows = [];
  let total = 0;
  invoiceTable.querySelectorAll("tbody tr").forEach((row, index) => {
    const name = row.cells[0].querySelector("select").value;
    const count = +row.cells[1].querySelector("input").value;
    const price = +row.cells[2].querySelector("input").value;
    const sum = count * price;
    total += sum;
    rows.push([`${index + 1}`, name, count, price.toLocaleString(), sum.toLocaleString()]);
  });

  doc.autoTable({
    startY: 125,
    head: [['No', 'Item Name', 'Quantity', 'Price (Toman)', 'Total']],
    body: rows.map(r => r),
    styles: { font: 'Vazir', halign: 'left', textDirection: 'ltr' },
    headStyles: { fillColor: [0, 53, 199], halign: 'left' },
    margin: { right: 10, left: 10 }
  });

  const y = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(12);
  doc.text(`Total: ${total.toLocaleString()} Toman`, 10, y, { align: "left" });
  doc.text(`Total in Rial: ${(total * 10).toLocaleString()} Rial`, 10, y + 8, { align: "left" });
  doc.text(`Card Number: 5022291510490442`, 10, y + 18, { align: "left" });

  doc.save("invoice.pdf");
}

// سوییچ تب‌ها
function showSection(id) {
  document.querySelectorAll("section").forEach(s => s.style.display = "none");
  document.getElementById(id).style.display = "block";
};


// اضافه‌کردن چک جدید
function addCheque() {
  const cheque = {
    number: document.getElementById("chequeNumber").value.trim(),
    amount: document.getElementById("chequeAmount").value.trim(),
    type: document.getElementById("chequeType").value,
    person: document.getElementById("chequePerson").value.trim(),
    date: new Date().toLocaleDateString("fa-IR"),
    done: false
  };

  if (!cheque.number || !cheque.amount || !cheque.person) {
    alert("لطفاً تمام فیلدها را پر کنید.");
    return;
  }

  const cheques = JSON.parse(localStorage.getItem("cheques") || "[]");
  cheques.push(cheque);
  localStorage.setItem("cheques", JSON.stringify(cheques));
  loadCheques();

  // پاک‌کردن فیلدها
  document.getElementById("chequeNumber").value = "";
  document.getElementById("chequeAmount").value = "";
  document.getElementById("chequePerson").value = "";
}

// بارگذاری چک‌ها در لیست
function loadCheques() {
  const list = document.getElementById("chequeList");
  list.innerHTML = "";
  const cheques = JSON.parse(localStorage.getItem("cheques") || "[]");

  cheques.forEach((cheque, index) => {
    const li = document.createElement("li");
    li.className = "card";
    li.id = "chequeDiv";
    li.style.border = "1px solid #333333"
    li.innerHTML = `
      <p><strong>شماره چک: </strong>${cheque.number}</p>
      <p><strong>مبلغ: </strong>${(+cheque.amount).toLocaleString()} تومان</p>
      <p><strong>نوع: </strong>${cheque.type}</p>
      <p><strong>شخص: </strong>${cheque.person}</p>
      <p><strong>تاریخ ثبت: </strong>${cheque.date}</p>
    `;

    const btnConfirm = document.createElement("button");
    btnConfirm.textContent = cheque.done ? "انجام شده" : "دریافت/پرداخت نشده";
    btnConfirm.className = "cheque-confirm";
    if (cheque.done) btnConfirm.classList.add("done");

    btnConfirm.onclick = () => {
      cheque.done = !cheque.done;
      cheques[index] = cheque;
      localStorage.setItem("cheques", JSON.stringify(cheques));
      loadCheques();
    };

    const btnDelete = document.createElement("button");
    btnDelete.textContent = "🗑️ حذف";
    btnDelete.className = "cheque-delete";
    btnDelete.onclick = () => {
      if (confirm("آیا از حذف این چک مطمئن هستید؟")) {
        cheques.splice(index, 1);
        localStorage.setItem("cheques", JSON.stringify(cheques));
        loadCheques();
      }
    };

    const buttonWrap = document.createElement("div");
    buttonWrap.style.marginTop = "10px";
    buttonWrap.appendChild(btnConfirm);
    buttonWrap.appendChild(btnDelete);
    li.appendChild(buttonWrap);
    list.appendChild(li);
  });
}

// بارگذاری اولیه
document.addEventListener("DOMContentLoaded", () => {
  loadCheques();
});


function loadHistory() {
  const list = document.getElementById("historyList");
  list.innerHTML = "";
  const history = JSON.parse(localStorage.getItem("history") || "[]");

  history.forEach((h, i) => {
    const li = document.createElement("li");
    li.className = "card";
    li.innerHTML = `
      <p><strong>نام: </strong>${h.name}</p>
      <p><strong>شماره: </strong>${h.phone}</p>
      <p><strong>مبلغ: </strong>${h.amount} تومان</p>
      <p><strong>بابت: </strong>${h.reason}</p>
      <p><strong>تاریخ: </strong>${h.date}</p>
      <button style="background-color: #c62828;" onclick="deleteHistory(${i})">❌ حذف</button>
    `;
    list.appendChild(li);
  });
}

function addManualHistory() {
  const name = document.getElementById("historyName").value;
  const phone = document.getElementById("historyPhone").value;
  const amount = document.getElementById("historyAmount").value;
  const reason = document.getElementById("historyReason").value;
  const date = new Date().toLocaleDateString("fa-IR");

  if (!name || !amount) return alert("نام و مبلغ الزامی است");

  const history = JSON.parse(localStorage.getItem("history") || "[]");
  history.push({ name, phone, amount, reason, date });
  localStorage.setItem("history", JSON.stringify(history));

  // ✅ کم کردن مبلغ پرداختی از بدهی مشتری
  const customers = JSON.parse(localStorage.getItem("customers") || "[]");
  const customer = customers.find(c => c.name === name);
  if (customer) {
    customer.debt = Math.max(0, Number(customer.debt || 0) - Number(amount));
    localStorage.setItem("customers", JSON.stringify(customers));
    loadCustomers();
  }

  // پاک‌کردن فیلدها و بارگذاری لیست
  document.getElementById("historyName").value = "";
  document.getElementById("historyPhone").value = "";
  document.getElementById("historyAmount").value = "";
  document.getElementById("historyReason").value = "";

  loadHistory();
}

function deleteHistory(index) {
  const history = JSON.parse(localStorage.getItem("history") || "[]");
  history.splice(index, 1);
  localStorage.setItem("history", JSON.stringify(history));
  loadHistory();
}

var is_NavClicked = 1;

function showNav(){
  if (is_NavClicked % 2 === 0) {
  document.getElementById("nav").style.right = "-4rem";
  document.getElementById("showNavBtn").style.right = "1rem";
  document.getElementById("showNavBtn_Icon").style.transform = "rotate(0deg)";
  is_NavClicked = is_NavClicked + 1;
  }
  else{
  document.getElementById("nav").style.right = "1rem";
  document.getElementById("showNavBtn").style.right = "6rem";
  document.getElementById("showNavBtn_Icon").style.transform = "rotate(180deg)";
  is_NavClicked = is_NavClicked + 1;
  }

}
