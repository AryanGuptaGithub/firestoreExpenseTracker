import { useState, useReducer, useEffect } from "react";
import "./App.css";

// components imports
import ExpenseForm from "./components/ExpenseForm/ExpenseForm";
import ExpenseInfo from "./components/ExpenseInfo/ExpenseInfo";
import ExpenseList from "./components/ExpenseList/ExpenseList";

// react toasts
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// firebase imports
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, deleteDoc, doc, updateDoc, onSnapshot } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDSTIISDLgrAIv8ORZXdvpjP7ySUga-Ojc",
  authDomain: "cloud-firestore-dbtesting.firebaseapp.com",
  projectId: "cloud-firestore-dbtesting",
  storageBucket: "cloud-firestore-dbtesting.firebasestorage.app",
  messagingSenderId: "709817292363",
  appId: "1:709817292363:web:20df7fd8d27bb78ae35fce"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const reducer = (state, action) => {
  const { payload } = action;
  switch (action.type) {
    case "SET_EXPENSES": {
      return { expenses: payload.expenses };
    }
    case "ADD_EXPENSE": {
      return {
        expenses: [payload.expense, ...state.expenses]
      };
    }
    case "REMOVE_EXPENSE": {
      return {
        expenses: state.expenses.filter((expense) => expense.id !== payload.id)
      };
    }
    case "UPDATE_EXPENSE": {
      const expensesDuplicate = [...state.expenses];
      expensesDuplicate[payload.expensePos] = payload.expense;
      return {
        expenses: expensesDuplicate
      };
    }
    default:
      return state;
  }
};

function App() {
  const [state, dispatch] = useReducer(reducer, { expenses: [] });
  const [expenseToUpdate, setExpenseToUpdate] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'expenses'), (snapshot) => {
      const expenses = [];
      snapshot.forEach((doc) => {
        expenses.push({
          id: doc.id, ...doc.data()
        });
      });
      dispatch({ type: 'SET_EXPENSES', payload: { expenses } });
    });
    return () => unsubscribe();
  }, []);

  const addExpense = async (expense) => {
    try {
      const docRef = await addDoc(collection(db, "expenses"), expense);
      const expenseWithId = { ...expense, id: docRef.id };
      dispatch({
        type: "ADD_EXPENSE",
        payload: { expense: expenseWithId }
      });
      toast.success("Expense added successfully.");
    }
    catch (error) {
      toast.error("Failed to add expense.");
    }
  };

  const deleteExpense = async (id) => {
    try {
      await deleteDoc(doc(db, "expenses", id));
      dispatch({ type: "REMOVE_EXPENSE", payload: { id } });
      toast.success("Expense deleted successfully.");
    } catch (error) {
      toast.error("Failed to delete expense.");
    }
  };

  const resetExpenseToUpdate = () => {
    setExpenseToUpdate(null);
  };

  const updateExpense = async (expense) => {
    const expensePos = state.expenses
      .map(function (exp) {
        return exp.id;
      })
      .indexOf(expense.id);

    if (expensePos === -1) {
      return false;
    }

    try {
      await updateDoc(doc(db, 'expenses', expense.id), {
        text: expense.text,
        amount: expense.amount
      });
      dispatch({ type: "UPDATE_EXPENSE", payload: { expensePos, expense } });
      toast.success("Expense updated successfully.");
      return true;
    } catch (error) {
      toast.error("Failed to update expense.");
      return false;
    }
  };

  return (
    <>
      <ToastContainer />
      <h2 className="mainHeading">Expense Tracker</h2>
      <div className="App">
        <ExpenseForm
          addExpense={addExpense}
          expenseToUpdate={expenseToUpdate}
          updateExpense={updateExpense}
          resetExpenseToUpdate={resetExpenseToUpdate}
        />
        <div className="expenseContainer">
          <ExpenseInfo expenses={state.expenses} />
          <ExpenseList
            expenses={state.expenses}
            deleteExpense={deleteExpense}
            changeExpenseToUpdate={setExpenseToUpdate}
          />
        </div>
      </div>
    </>
  );
}

export default App;