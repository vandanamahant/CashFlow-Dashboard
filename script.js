let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let salary = Number(localStorage.getItem("salary")) || 0;

const salaryInput = document.getElementById("salary");
const expenseNameInput = document.getElementById("expenseName");
const expenseAmountInput = document.getElementById("expenseAmount");

const addExpenseBtn = document.getElementById("addExpenseBtn");

const salaryDisplay = document.getElementById("salaryDisplay");
const expenseDisplay = document.getElementById("expenseDisplay");
const balanceDisplay = document.getElementById("balanceDisplay");

const expenseList = document.getElementById("expenseList");
const error = document.getElementById("error");
const warningBanner = document.getElementById("warningBanner");

salaryInput.value = salary;

let chart = null;

function updateDashboard() {
    const totalExpenses = expenses.reduce(
        (sum, item) => sum + item.amount,
        0
    );

    const balance = salary - totalExpenses;

    salaryDisplay.textContent = `₹${salary}`;
    expenseDisplay.textContent = `₹${totalExpenses}`;
    balanceDisplay.textContent = `₹${balance}`;

    expenseList.innerHTML = "";

    expenses.forEach((expense, index) => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${expense.name}</td>
            <td>₹${expense.amount}</td>
            <td>
                <button
                    class="delete-btn"
                    onclick="deleteExpense(${index})"
                >
                    Delete
                </button>
            </td>
        `;

        expenseList.appendChild(row);
    });

    if (
        salary > 0 &&
        balance <= salary * 0.10
    ) {
        warningBanner.style.display = "block";

        warningBanner.textContent =
            "⚠ Warning: Remaining balance is below 10% of salary!";

        balanceDisplay.classList.add("low-balance");
    } else {
        warningBanner.style.display = "none";

        balanceDisplay.classList.remove("low-balance");
    }

    localStorage.setItem(
        "expenses",
        JSON.stringify(expenses)
    );

    localStorage.setItem(
        "salary",
        salary
    );

    updateChart(
        totalExpenses,
        balance
    );
}

addExpenseBtn.addEventListener(
    "click",
    () => {
        const salaryValue =
            Number(salaryInput.value);

        const expenseName =
            expenseNameInput.value.trim();

        const expenseAmount =
            Number(expenseAmountInput.value);

        error.textContent = "";

        if (
            salaryValue <= 0 ||
            expenseName === "" ||
            expenseAmount <= 0
        ) {
            error.textContent =
                "Please enter valid values.";
            return;
        }

        const currentExpenses =
            expenses.reduce(
                (sum, item) =>
                    sum + item.amount,
                0
            );

        if (
            currentExpenses +
                expenseAmount >
            salaryValue
        ) {
            error.textContent =
                "Total expenses cannot exceed salary.";
            return;
        }

        salary = salaryValue;

        expenses.push({
            name: expenseName,
            amount: expenseAmount
        });

        expenseNameInput.value = "";
        expenseAmountInput.value = "";

        updateDashboard();
    }
);

function deleteExpense(index) {
    expenses.splice(index, 1);
    updateDashboard();
}

function updateChart(
    totalExpenses,
    balance
) {
    const ctx =
        document
            .getElementById("expenseChart")
            .getContext("2d");

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {
        type: "pie",

        data: {
            labels: [
                "Expenses",
                "Remaining Balance"
            ],

            datasets: [
                {
                    data: [
                        totalExpenses,
                        balance
                    ],

                    backgroundColor: [
                        "#ff6384",
                        "#36a2eb"
                    ]
                }
            ]
        },

        options: {
            responsive: true
        }
    });
}

document
    .getElementById("downloadBtn")
    .addEventListener(
        "click",
        generatePDF
    );

function generatePDF() {
    const { jsPDF } =
        window.jspdf;

    const doc = new jsPDF();

    const totalExpenses =
        expenses.reduce(
            (sum, item) =>
                sum + item.amount,
            0
        );

    const balance =
        salary - totalExpenses;

    doc.setFontSize(18);

    doc.text(
        "Cash Flow Report",
        20,
        20
    );

    doc.setFontSize(12);

    doc.text(
        `Salary: ₹${salary}`,
        20,
        35
    );

    doc.text(
        `Total Expenses: ₹${totalExpenses}`,
        20,
        45
    );

    doc.text(
        `Remaining Balance: ₹${balance}`,
        20,
        55
    );

    let y = 75;

    doc.text(
        "Expense List:",
        20,
        y
    );

    y += 10;

    expenses.forEach(
        (expense) => {
            doc.text(
                `${expense.name} - ₹${expense.amount}`,
                20,
                y
            );

            y += 10;
        }
    );

    doc.save(
        "CashFlowReport.pdf"
    );
}

updateDashboard();