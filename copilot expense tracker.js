let expenses =
JSON.parse(localStorage.getItem("expenses")) || [];

let budgets =
JSON.parse(localStorage.getItem("budgets")) || {};

let recurringExpenses =
JSON.parse(localStorage.getItem("recurringExpenses")) || [];

let categoryChart;
let monthlyChart;

document
.getElementById("expenseForm")
.addEventListener("submit", addExpense);

document
.getElementById("budgetForm")
.addEventListener("submit", saveBudget);

document
.getElementById("recurringForm")
.addEventListener("submit", addRecurring);

function addExpense(e){

    e.preventDefault();

    expenses.push({
        name:name.value,
        amount:Number(amount.value),
        date:date.value,
        category:category.value
    });

    saveExpenses();

    expenseForm.reset();

    render();
}

function saveExpenses(){

    localStorage.setItem(
        "expenses",
        JSON.stringify(expenses)
    );
}

function saveBudget(e){

    e.preventDefault();

    budgets[
        budgetCategory.value
    ]=
    Number(budgetAmount.value);

    localStorage.setItem(
        "budgets",
        JSON.stringify(budgets)
    );

    renderBudgets();
}

function addRecurring(e){

    e.preventDefault();

    recurringExpenses.push({

        name:recurringName.value,
        amount:Number(recurringAmount.value),
        category:recurringCategory.value

    });

    localStorage.setItem(
        "recurringExpenses",
        JSON.stringify(recurringExpenses)
    );

    recurringForm.reset();

    renderRecurring();
}

function renderRecurring(){

    recurringTable.innerHTML="";

    recurringExpenses.forEach((r,index)=>{

        recurringTable.innerHTML += `
        <tr>
            <td>${r.name}</td>
            <td>£${r.amount}</td>
            <td>${r.category}</td>
            <td>
                <button onclick="deleteRecurring(${index})">
                    Delete
                </button>
            </td>
        </tr>`;
    });
}

function deleteRecurring(index){

    recurringExpenses.splice(index,1);

    localStorage.setItem(
        "recurringExpenses",
        JSON.stringify(recurringExpenses)
    );

    renderRecurring();
}

function renderBudgets(){

    budgetContainer.innerHTML="";

    Object.keys(budgets)
    .forEach(category=>{

        let budget=budgets[category];

        let spent=expenses
        .filter(e=>category==="Overall" || e.category===category)
        .reduce((a,b)=>a+b.amount,0);

        let percent=(spent/budget)*100;

        let status="";

        if(percent>=100)
            status="danger";

        else if(percent>=80)
            status="warning";

        budgetContainer.innerHTML+=`
        <p class="${status}">
            ${category}
            :
            £${spent.toFixed(2)}
            /
            £${budget.toFixed(2)}
            (${percent.toFixed(0)}%)
        </p>`;
    });
}

function displayExpenses(){

    expenseTable.innerHTML="";

    expenses.forEach((expense,index)=>{

        expenseTable.innerHTML += `
        <tr>

            <td>${expense.name}</td>
            <td>£${expense.amount.toFixed(2)}</td>
            <td>${expense.date}</td>
            <td>${expense.category}</td>

            <td>
                <button onclick="deleteExpense(${index})">
                    Delete
                </button>
            </td>

        </tr>`;
    });
}

function deleteExpense(index){

    expenses.splice(index,1);

    saveExpenses();

    render();
}

function categoryTotals(){

    const totals={};

    expenses.forEach(expense=>{

        totals[expense.category] =
        (totals[expense.category] || 0)
        + expense.amount;
    });

    return totals;
}

function monthlyTotals(){

    const monthly={};

    expenses.forEach(expense=>{

        const month =
        expense.date.slice(0,7);

        monthly[month] =
        (monthly[month] || 0)
        + expense.amount;
    });

    return monthly;
}

function updateAnalytics(){

    let total =
    expenses.reduce(
        (a,b)=>a+b.amount,
        0
    );

    totalExpenses.textContent =
    "£"+total.toFixed(2);

    let categories=
    categoryTotals();

    let highest="None";
    let max=0;

    Object.keys(categories)
    .forEach(cat=>{

        if(categories[cat]>max){

            highest=cat;
            max=categories[cat];
        }
    });

    highestCategory.textContent =
    `${highest} (£${max.toFixed(2)})`;

    const monthly=
    Object.values(
        monthlyTotals()
    );

    if(monthly.length<2)
        spendingTrend.textContent=
        "Not Enough Data";
    else if(monthly.at(-1)>monthly.at(-2))
        spendingTrend.textContent=
        "Increasing 📈";
    else if(monthly.at(-1)<monthly.at(-2))
        spendingTrend.textContent=
        "Decreasing 📉";
    else
        spendingTrend.textContent=
        "Stable";
}

function renderCharts(){

    const categories=
    categoryTotals();

    if(categoryChart)
        categoryChart.destroy();

    categoryChart=
    new Chart(
        categoryChartCanvas =
        document.getElementById("categoryChart"),
    {
        type:"pie",
        data:{
            labels:Object.keys(categories),
            datasets:[{
                data:Object.values(categories)
            }]
        }
    });

    const months=
    monthlyTotals();

    if(monthlyChart)
        monthlyChart.destroy();

    monthlyChart=
    new Chart(
        document.getElementById(
            "monthlyChart"
        ),
        {
            type:"line",
            data:{
                labels:Object.keys(months),
                datasets:[{
                    label:"Monthly Spending",
                    data:Object.values(months)
                }]
            }
        }
    );
}

function downloadReport(){

    const month=
    reportMonth.value;

    const data=
    expenses.filter(e=>
        e.date.startsWith(month)
    );

    let csv=
    "Name,Amount,Category,Date\n";

    data.forEach(expense=>{

        csv+=
        `${expense.name},
${expense.amount},
${expense.category},
${expense.date}\n`;
    });

    let total =
    data.reduce(
        (a,b)=>a+b.amount,
        0
    );

    csv += `\nTOTAL,${total}`;

    const blob =
    new Blob([csv],
    {type:"text/csv"});

    const a=
    document.createElement("a");

    a.href=
    URL.createObjectURL(blob);

    a.download=
    `${month}-report.csv`;

    a.click();
}

function render(){

    displayExpenses();

    renderBudgets();

    renderRecurring();

    updateAnalytics();

    renderCharts();
}

render();
