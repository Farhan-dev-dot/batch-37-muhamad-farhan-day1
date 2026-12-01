#

Batch : 37
Talent : muhamad farhan
Materi : Test Database - SQL
Waktu : 50 Menit

> Isi jawaban sesuai nomor soal yang diberikan

### Soal 1

```md
pada tabel customers, empolyees, dan suplier bisa dapat ditambahkan tabel addresses untuk Menghindari penyimpanan data alamat yang berulang pada tabel customers, employees, dan suppliers.
```

### Soal 2

```md
1. Warehouses dan Product Information

Tabel: warehouses dan product_information.

Tabel penghubung: inventories.

Alasan: Satu gudang dapat menyimpan banyak produk, sedangkan satu produk dapat disimpan di beberapa gudang.

Fungsi agregasi: Menyimpan jumlah stok setiap produk di masing-masing gudang.

2. Orders dan Product Information

Tabel: orders dan product_information.

Tabel penghubung: order_items.

Alasan: Satu pesanan dapat memiliki banyak produk, sedangkan satu produk dapat muncul dalam banyak pesanan.

Fungsi agregasi: Menyimpan detail produk yang dipesan, seperti harga dan jumlah barang.
```

### Soal 3

```sql
select p.product_name,
oi.quantity,
oi.unit_price,
oi.quantity * oi.unit_price as subtotal
from oe.order_items oi
join oe.product_information p using (product_id)
where oi.order_id = 5 ;
```

### Soal 4

```sql
select
    country_id,
    count (*) as jumlah_pelanggan
from oe.customers
group by country_id
order by country_id;
```

### Soal 5

```sql
select c.customer_id,
     concat(c.cust_first_name, ' ', c.cust_last_name) AS customer_name,
    c.country_id,
	count(o.order_id) as jumlah_order,
	sum(o.order_total) as total_belanja
from oe.customers c
join oe.orders o on c.customer_id = o.customer_id
group by c.customer_id, c.country_id
order by total_belanja desc;

```

### Soal 6

```sql
<isi jawaban disini>
```

### Soal 7

```sql
<isi jawaban disini>
```

### Soal 8

```sql
<isi jawaban disini>
```

### Soal 9

```sql
<isi jawaban disini>
```

### Soal 10

```sql
<isi jawaban disini>
```
