import { BankAccount } from "./BankAccount.js";

const acc = new BankAccount("ACC-1002", "Kang Dian", 1000000);
acc.deposit(500000);
acc.accountNumber = "ACC-1001";
console.log(acc.balance);
console.log(JSON.stringify(acc.toJSON()));

try {
  acc.withdraw(2000000);
} catch (err) {
  console.log("ERROR:", err.message);
}
