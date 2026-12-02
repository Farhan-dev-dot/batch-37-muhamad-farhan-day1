# Challanges

## hint

1. Buat table mapping terlebih dulu (e.g: oe.customer_mapping), table mapping adalah table
   mediator antara table source (oe.customers) dan table target (hr.location & hr.countries).
1. Di table mapping tambahkan kolom location_id dan country_id

```sql
create table oe.customer_mapping (
    customer_id  integer  primary key,
    location_id  integer,
    country_id   char(2)
);

insert into oe.customer_mapping (customer_id, country_id)
select customer_id, country_id
from   oe.customers;
```

## soal no 1

Pindahkan informasi cust_street_address,cust_postal_code,cust_city, cust_state_province dari table
oe.customers ke table hr.locations.

```sql
insert into hr.locations
       (street_address, postal_code, city, state_province, country_id)
select
       c.cust_street_address,
       c.cust_postal_code,
       c.cust_city,
       c.cust_state_province,
       m.country_id
from   oe.customers c ;
```

## soal no 2

Pindahkan informasi country_id dari table oe.customers ke table hr.countires

```sql
insert into hr.countries (country_id, country_name)
select
    country_id,
    country_id
from oe.customers;
```

## soal no 3

Pindahkan informasi country_id dari table oe.customers ke table hr.countires

```sql
alter table oe.customers rename column country_id to country_id_old;

alter table oe.customers
    add column location_id integer,
    add column country_id  char(2);

update oe.customers c
set    location_id = m.location_id,
       country_id  = m.country_id
from   oe.customer_mapping m
where  m.customer_id = c.customer_id;

alter table oe.customers
    add constraint fk_customers_location
    foreign key (location_id) references hr.locations (location_id);

alter table oe.customers
    add constraint fk_customers_country
    foreign key (country_id) references hr.countries (country_id);

alter table oe.customers
    drop column cust_street_address,
    drop column cust_postal_code,
    drop column cust_city,
    drop column cust_state_province,
    drop column country_id_old;
```
