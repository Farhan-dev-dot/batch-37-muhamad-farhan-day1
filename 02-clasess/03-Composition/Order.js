export class OrderItem {
  constructor(productName, unitPrice, quantity) {
    if (unitPrice <= 0) {
      throw new Error("unitPrice harus lebih dari 0");
    }

    if (quantity <= 0) {
      throw new Error("quantity harus lebih dari 0");
    }

    this.productName = productName;
    this.unitPrice = unitPrice;
    this.quantity = quantity;
  }

  subtotal() {
    return this.unitPrice * this.quantity;
  }
}

export class Order {
  constructor(orderId) {
    this.orderId = orderId;
    this.items = [];
  }

  addItem(name, price, qty) {
    const item = new OrderItem(name, price, qty);
    this.items.push(item);
  }

  getItems() {
    return [...this.items];
  }

  totalAmount() {
    return this.items.reduce((total, item) => total + item.subtotal(), 0);
  }

  toJSON() {
    return {
      orderId: this.orderId,
      itemCount: this.items.length,
      totalAmount: this.totalAmount(),
      items: this.items.map((item) => ({
        productName: item.productName,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        subtotal: item.subtotal(),
      })),
    };
  }
}
