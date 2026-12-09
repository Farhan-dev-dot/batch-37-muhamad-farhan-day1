export class BankAccount {
  // 1.  private field (Encapsulation)
  #accountNumber;
  #ownerName;
  #balance;

  constructor(accountNumber, ownerName, balance = 0) {
    this.#accountNumber = accountNumber;
    this.#ownerName = ownerName;
    this.#balance = balance;
  }

  get accountNumber() {
    return this.#accountNumber;
  }

  get ownerName() {
    return this.#ownerName;
  }

  set ownerName(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new TypeError("Nama pemilik harus berupa string tidak kosong");
    }
    this.#ownerName = value;
  }

  get balance() {
    return this.#balance;
  }

  deposit(amount) {
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      throw new RangeError("Deposit harus berupa angka positif");
    }

    this.#balance += amount;
  }

  withdraw(amount) {
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      throw new RangeError("Withdraw harus berupa angka positif");
    }

    if (amount > this.#balance) {
      throw new RangeError("Saldo tidak mencukupi");
    }

    this.#balance -= amount;
  }

  toJSON() {
    return {
      accountNumber: this.#accountNumber,
      ownerName: this.#ownerName,
      balance: this.#balance,
    };
  }
}
