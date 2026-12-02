create table oe.customer_mapping (
    customer_id  integer  primary key,
    location_id  integer,
    country_id   char(2)
);

insert into oe.customer_mapping (customer_id, country_id)
select customer_id, country_id
from   oe.customers;

-- soal 1: 
alter table hr.locations add column customer_id integer;

insert into hr.locations
       (street_address, postal_code, city, state_province, country_id, customer_id)
select
       c.cust_street_address,
       c.cust_postal_code,
       c.cust_city,
       c.cust_state_province,
       m.country_id,
       c.customer_id
from   oe.customers c
join   oe.customer_mapping m on m.customer_id = c.customer_id;

update oe.customer_mapping m
set    location_id = l.location_id
from   hr.locations l
where  l.customer_id = m.customer_id;

alter table hr.locations drop column customer_id;

-- soal 2
insert into hr.countries (country_id, country_name)
select distinct
    c.country_id,
    c.country_id
from oe.customers c
where c.country_id is not null
  and not exists (
      select 1 from hr.countries x where x.country_id = c.country_id
  );

-- soal 3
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