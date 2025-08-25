const loginTab = document.getElementById('login-tab');
const signupTab = document.getElementById('signup-tab');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const authMsg = document.getElementById('auth-msg');

// ✅ Updated API base URL
const API_BASE_URL = 'https://k3ouaux2m4.execute-api.ap-northeast-3.amazonaws.com';

function switchTab(tab) {
  if (tab === 'login') {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    authMsg.innerText = '';
  } else {
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    authMsg.innerText = '';
  }
}

loginTab.addEventListener('click', () => switchTab('login'));
signupTab.addEventListener('click', () => switchTab('signup'));

document.addEventListener('DOMContentLoaded', () => {
  if (loginTab && signupTab) {
    switchTab('login');
  }

  if (document.getElementById('welcome-msg')) {
    loadDashboard();
  }
});

// --------- LOGIN FORM ---------
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    authMsg.innerText = '';

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value.trim();

    try {
      const res = await fetch(`https://k3ouaux2m4.execute-api.ap-northeast-3.amazonaws.com/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('userEmail', email);
        localStorage.setItem('userName', data.name);
        window.location.href = 'dashboard.html';
      } else {
        authMsg.innerText = data.message || 'Login failed';
      }
    } catch (err) {
      authMsg.innerText = 'Error connecting to server';
    }
  });
}

// --------- SIGNUP FORM ---------
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    authMsg.innerText = '';

    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value.trim();
    const confirm = document.getElementById('signup-confirm').value.trim();

    if (password !== confirm) {
      authMsg.innerText = "Passwords don't match";
      return;
    }

    try {
      const res = await fetch(`https://k3ouaux2m4.execute-api.ap-northeast-3.amazonaws.com/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        authMsg.style.color = 'green';
        authMsg.innerText = 'Signup successful! You can now login.';
        switchTab('login');
      } else {
        authMsg.innerText = data.message || 'Signup failed';
      }
    } catch (err) {
      authMsg.innerText = 'Error connecting to server';
    }
  });
}

// --------- DASHBOARD ---------
function loadDashboard() {
  const userName = localStorage.getItem('userName');
  const userEmail = localStorage.getItem('userEmail');
  const welcomeMsg = document.getElementById('welcome-msg');
  const expensesUl = document.getElementById('expenses-ul');
  const dashboardMsg = document.getElementById('dashboard-msg');
  const logoutBtn = document.getElementById('logout-btn');
  const addExpenseForm = document.getElementById('add-expense-form');

  if (!userEmail) {
    window.location.href = 'index.html';
    return;
  }

  welcomeMsg.innerText = `Welcome, ${userName}!`;

  async function fetchExpenses() {
    dashboardMsg.innerText = 'Loading expenses...';
    try {
      const res = await fetch(`https://k3ouaux2m4.execute-api.ap-northeast-3.amazonaws.com/get_expenses?user_email=${encodeURIComponent(userEmail)}`);
      const data = await res.json();

      if (res.ok) {
        expensesUl.innerHTML = '';
        if (data.expenses && data.expenses.length > 0) {
          data.expenses.forEach((exp) => {
            const li = document.createElement('li');
            li.innerText = `${exp.date} - ${exp.category} - $${exp.amount} - ${exp.description}`;
            expensesUl.appendChild(li);
          });
          dashboardMsg.innerText = '';
        } else {
          expensesUl.innerHTML = '<li>No expenses found.</li>';
          dashboardMsg.innerText = '';
        }
      } else {
        dashboardMsg.innerText = data.message || 'Failed to load expenses';
      }
    } catch (err) {
      dashboardMsg.innerText = 'Error connecting to server';
    }
  }

  fetchExpenses();

  addExpenseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    dashboardMsg.innerText = '';

    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value.trim();
    const date = document.getElementById('date').value;
    const description = document.getElementById('description').value.trim();

    if (isNaN(amount) || amount <= 0) {
      dashboardMsg.innerText = 'Amount must be a positive number';
      return;
    }
    if (!category) {
      dashboardMsg.innerText = 'Category is required';
      return;
    }
    if (!date) {
      dashboardMsg.innerText = 'Date is required';
      return;
    }

    try {
      const res = await fetch(`https://k3ouaux2m4.execute-api.ap-northeast-3.amazonaws.com/add-expense`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_email: userEmail,
          amount,
          category,
          date,
          description,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        dashboardMsg.style.color = 'green';
        dashboardMsg.innerText = 'Expense added!';
        addExpenseForm.reset();
        fetchExpenses();
      } else {
        dashboardMsg.style.color = 'red';
        dashboardMsg.innerText = data.message || 'Failed to add expense';
      }
    } catch (err) {
      dashboardMsg.style.color = 'red';
      dashboardMsg.innerText = 'Error connecting to server';
    }
  });

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    window.location.href = 'index.html';
  });
}
