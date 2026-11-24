

const monthInput = document.getElementById("month");
const expenseForm = document.getElementById("expenseForm");

const totalSpentElement = document.getElementById("totalSpent");
const remainingBudgetElement = document.getElementById("remainingBudget");

const expenseList = document.getElementById("expenseList");
const emptyMessage = document.getElementById("emptyMessage");

const budgetInput = document.getElementById("monthlyBudget");
const saveBudgetButton = document.getElementById("saveBudget");

const dateInput = document.getElementById("date");


const today = new Date();

function getLocalDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

const currentDate = getLocalDate(today);
const currentMonth = currentDate.slice(0, 7);

monthInput.value = currentMonth;
dateInput.value = currentDate;



let monthlyBudgets =
    JSON.parse(localStorage.getItem("monthlyBudgets")) || {};

let expenses =
    JSON.parse(localStorage.getItem("expenses")) || [];



function displayBudget() {

    const selectedMonth = monthInput.value;

    budgetInput.value =
        monthlyBudgets[selectedMonth] ?? "";

    updateSummary();
}




saveBudgetButton.addEventListener("click", function() {

    const selectedMonth = monthInput.value;
    const budget = Number(budgetInput.value);

    if (!selectedMonth) {
        alert("Please select a month.");
        return;
    }

    if (!budgetInput.value.trim() ||
        !Number.isFinite(budget) ||
        budget <= 0) {

        alert("Please enter a valid budget.");
        return;
    }

    monthlyBudgets[selectedMonth] = budget;

    localStorage.setItem(
        "monthlyBudgets",
        JSON.stringify(monthlyBudgets)
    );

    displayBudget();

    alert("Budget saved successfully!");

});



expenseForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const amount = Number(document.getElementById("amount").value);

    const description =
        document.getElementById("description").value.trim();

    const category =
        document.getElementById("category").value;

    const date = dateInput.value;

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    if (!date || !date.startsWith(monthInput.value)) {
        alert("Please select a date from the selected month.");
        return;
    }

    const expense = {
        id: Date.now(),
        amount: amount,
        description: description,
        category: category,
        date: date
    };

    expenses.push(expense);

    localStorage.setItem(
        "expenses",
        JSON.stringify(expenses)
    );

    expenseForm.reset();

    dateInput.value = currentMonth === monthInput.value
        ? currentDate
        : monthInput.value + "-01";

    renderExpenses();

});




function renderExpenses() {

    expenseList.innerHTML = "";

    const selectedMonth = monthInput.value;

    const monthlyExpenses = expenses.filter(function(expense) {

        return expense.date.startsWith(selectedMonth);

    });

    emptyMessage.style.display =
        monthlyExpenses.length === 0 ? "block" : "none";

    monthlyExpenses.forEach(function(expense) {

        const row = document.createElement("tr");

        const dateCell = document.createElement("td");
        const descriptionCell = document.createElement("td");
        const categoryCell = document.createElement("td");
        const amountCell = document.createElement("td");
        const actionCell = document.createElement("td");

        dateCell.textContent = expense.date;
        descriptionCell.textContent = expense.description;
        categoryCell.textContent = expense.category;

        amountCell.textContent =
            "₹" + expense.amount.toLocaleString("en-IN");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteExpense(expense.id);
        });

        actionCell.appendChild(deleteButton);

        row.append(
            dateCell,
            descriptionCell,
            categoryCell,
            amountCell,
            actionCell
        );

        expenseList.appendChild(row);

    });

    updateSummary();

}



function updateSummary() {

    const selectedMonth = monthInput.value;

    const monthlyExpenses = expenses.filter(function(expense) {

        return expense.date.startsWith(selectedMonth);

    });

    const totalSpent = monthlyExpenses.reduce(function(total, expense) {

        return total + expense.amount;

    }, 0);

    const budget = monthlyBudgets[selectedMonth] || 0;

    const remaining = budget - totalSpent;

    totalSpentElement.textContent =
        "₹" + totalSpent.toLocaleString("en-IN");

    remainingBudgetElement.textContent =
        "₹" + remaining.toLocaleString("en-IN");

}


function deleteExpense(id) {

    expenses = expenses.filter(function(expense) {

        return expense.id !== id;

    });

    localStorage.setItem(
        "expenses",
        JSON.stringify(expenses)
    );

    renderExpenses();

}




monthInput.addEventListener("change", function() {

    displayBudget();

    if (monthInput.value === currentMonth) {
        dateInput.value = currentDate;
    } else if (monthInput.value) {
        dateInput.value = monthInput.value + "-01";
    }

    renderExpenses();

});


displayBudget();
renderExpenses();