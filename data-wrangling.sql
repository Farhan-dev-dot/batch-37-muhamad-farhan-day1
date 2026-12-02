-- Buat tabel mediator antara oe.customers (sumber) dan
-- hr.locations / hr.countries (tujuan).
-- location_id bertipe serial agar nomornya terisi otomatis dan naik +1
-- untuk setiap customer.
create table oe.customer_mapping (
    customer_id  integer primary key,
    location_id  serial,
    country_id   char(2)
);

-- Atur sequence location_id supaya mulai dari (max location_id di
-- hr.locations + 1), sehingga tidak bentrok dengan location_id yang sudah ada.
select setval(
    pg_get_serial_sequence('oe.customer_mapping', 'location_id'),
    coalesce((select max(location_id) from hr.locations), 0) + 1,
    false
);

-- Isi mapping dari oe.customers. customer_id dan country_id disalin,
-- location_id terisi otomatis dari sequence.
insert into oe.customer_mapping (customer_id, country_id)
select customer_id, country_id
from   oe.customers
order  by customer_id;

-- Cek country_id customer yang belum ada di hr.countries.
-- Hasil > 0 berarti ada negara yang harus ditambahkan dulu.
select count(*)
from   oe.customer_mapping m
where  m.country_id is not null
  and  not exists (select 1 from hr.countries x where x.country_id = m.country_id);

-- Tambahkan negara yang kurang (hasil cek: hanya 'ID' / Indonesia).
-- region_id wajib diisi (NOT NULL); 3 = Asia.
-- Harus dijalankan SEBELUM insert ke hr.locations karena
-- hr.locations.country_id adalah FK ke hr.countries.
insert into hr.countries (country_id, country_name, region_id)
values ('ID', 'Indonesia', 3);

-- Pindahkan street address, postal code, city, dan state province
-- dari oe.customers ke hr.locations. location_id dan country_id
-- diambil dari tabel mapping, sehingga setiap customer punya lokasi sendiri.
insert into hr.locations
       (location_id, street_address, postal_code, city, state_province, country_id)
select m.location_id,
       c.cust_street_address,
       c.cust_postal_code,
       c.cust_city,
       c.cust_state_province,
       m.country_id
from   oe.customers c
join   oe.customer_mapping m on m.customer_id = c.customer_id;

-- Tambah kolom location_id di oe.customers (awalnya NULL semua).
alter table oe.customers
    add column location_id integer;

-- Isi location_id di oe.customers dari mapping, sehingga setiap
-- customer menunjuk ke baris alamatnya di hr.locations.
update oe.customers c
set    location_id = m.location_id
from   oe.customer_mapping m
where  m.customer_id = c.customer_id;

-- Buat relasi FK: oe.customers.location_id -> hr.locations.location_id.
alter table oe.customers
    add constraint fk_customers_locations
    foreign key (location_id)
    references hr.locations (location_id);

-- Buat relasi FK: oe.customers.country_id -> hr.countries.country_id.
alter table oe.customers
    add constraint fk_customers_countries
    foreign key (country_id)
    references hr.countries (country_id);

-- Hapus kolom alamat lama karena datanya sudah pindah ke hr.locations.
-- LANGKAH INI TIDAK BISA DIBATALKAN, jalankan setelah semua cek benar.
alter table oe.customers
    drop column cust_street_address,
    drop column cust_postal_code,
    drop column cust_city,
    drop column cust_state_province;

-- Lihat hasil akhir oe.customers.
select * from oe.customers;

-- Hapus tabel mapping setelah semua hasil dicek dan benar.
drop table oe.customer_mapping;