// Quiz Functional Programming

let employees = [];

// 2. Buat function yang implementasi functional programming based on sql berikut :
// function untuk menambahkan data employee
function insertEmployee(input) {
  const {
    first_name = null,
    last_name,
    email,
    department_id = null,
    phone_number = null,
    hire_date,
    salary,
    employment_status,
    employment_type,
    createdAt = new Date(),
    updatedAt = new Date(),
  } = input;

  const now = new Date();

  const row = {
    first_name,
    last_name,
    email,
    department_id,
    phone_number,
    hire_date,
    salary,
    employment_status,
    employment_type,
    createdAt: now,
    updatedAt: now,
  };

  employees.push(row);
  return row;
}

// 1. Modelkan table employees diatas menjadi model di javascript.
const emp1 = {
  first_name: "Steven",
  last_name: "King",
  email: "steven.king@acme.us",
  phone_number: "515.123.4567",
  hire_date: new Date("1987-06-17"),
  salary: 24000.0,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};

const emp2 = {
  first_name: "Neena",
  last_name: "Kochhar",
  email: "neena.kochhar@acme.us",
  phone_number: "515.123.4568",
  hire_date: new Date("1989-09-21"),
  salary: 17000.0,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};

const emp3 = {
  first_name: "Lex",
  last_name: "De Haan",
  email: "lex.de.haan@acme.us",
  department_id: 2,
  phone_number: "515.123.4569",
  hire_date: new Date("1993-01-13"),
  salary: 17000.0,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};

const emp4 = {
  first_name: "Alexander",
  last_name: "Hunold",
  email: "alexander.hunold@acme.us",
  phone_number: "590.423.4567",
  hire_date: new Date("1990-01-03"),
  salary: 9000.0,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};

const emp5 = {
  first_name: "Bruce",
  last_name: "Ernst",
  email: "bruce.ernst@acme.us",
  phone_number: "590.423.4568",
  hire_date: new Date("1991-05-21"),
  salary: 6000.0,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};

const emp6 = {
  first_name: "David",
  last_name: "Austin",
  email: "david.austin@acme.us",
  phone_number: "590.423.4569",
  hire_date: new Date("1997-06-25"),
  salary: 4800.0,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};

const emp7 = {
  first_name: "Valli",
  last_name: "Pataballa",
  email: "valli.pataballa@acme.us",
  phone_number: "590.423.4560",
  hire_date: new Date("1998-02-05"),
  salary: 4800.0,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};

const emp8 = {
  first_name: "Diana",
  last_name: "Lorentz",
  email: "diana.lorentz@acme.us",
  phone_number: "590.423.5567",
  hire_date: new Date("1999-02-07"),
  salary: 4200.0,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};

const emp9 = {
  first_name: "Nancy",
  last_name: "Greenberg",
  email: "nancy.greenberg@acme.us",
  phone_number: "515.124.4569",
  hire_date: new Date("1994-08-17"),
  salary: 12000.0,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};

const emp10 = {
  first_name: "Daniel",
  last_name: "Faviet",
  email: "daniel.faviet@acme.us",
  phone_number: "515.124.4169",
  hire_date: new Date("1994-08-16"),
  salary: 9000.0,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};

const emp11 = {
  first_name: "John",
  last_name: "Chen",
  email: "john.chen@acme.us",
  phone_number: "515.124.4269",
  hire_date: new Date("1997-09-28"),
  salary: 8200.0,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};

const emp12 = {
  first_name: "Ismael",
  last_name: "Sciarra",
  email: "ismael.sciarra@acme.us",
  phone_number: "515.124.4369",
  hire_date: new Date("1997-09-30"),
  salary: 7700.0,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};

const emp13 = {
  first_name: "José Manuel",
  last_name: "Urman",
  email: "jose.manuel.urman@acme.us",
  department_id: 2,
  phone_number: "515.124.4469",
  hire_date: new Date("1998-03-07"),
  salary: 150000,
  employment_status: "ACTIVE",
  employment_type: "PERMANENT",
};
try {
  insertEmployee(emp1);
  insertEmployee(emp2);
  insertEmployee(emp3);
  insertEmployee(emp4);
  insertEmployee(emp5);
  insertEmployee(emp6);
  insertEmployee(emp7);
  insertEmployee(emp8);
  insertEmployee(emp9);
  insertEmployee(emp10);
  insertEmployee(emp11);
  insertEmployee(emp12);
  insertEmployee(emp13);
} catch (error) {
  console.log(error.message);
}
console.log(employees);

// 3. Buat function yang implementasi functional programming based on sql berikut :
// 1. SELECT first_name || ' ' || last_name AS full_name, email, salary FROM employees;

const emp = employees.map((e) => ({
  full_name: `${e.first_name} ${e.last_name}`,
  email: e.email,
  salary: e.salary,
}));

console.log("nullish : ");
console.log(emp);

//2 SELECT * FROM employees WHERE salary > 120000;

const salary = employees.filter((e) => e.salary > 12000);
console.log("salary > 12000 : ");
console.log(salary);

//3. SELECT * FROM employees WHERE department_id = 2 AND employment_status = 'ACTIVE' AND salary  BETWEEN 140000 AND 160000;

const depart = employees.filter(
  (e) =>
    e.department_id === 2 &&
    e.employment_status === "ACTIVE" &&
    e.salary >= 140000 &&
    e.salary <= 160000,
);
console.log(
  "department_id = 2 AND employment_status = 'ACTIVE' AND salary  BETWEEN 140000 AND 160000 : ",
);
console.log(depart);

// console.log(department);

//4. SELECT * FROM employees WHERE manager_id IS NULL;
const manager = employees.filter((e) => e.manager_id === null);
console.log("manager_id IS NULL : ");
console.log(manager);

//5. SELECT * FROM employees ORDER BY salary DESC, last_name ASC;

const employeesSorted = employees.toSorted(
  (a, b) => b.salary - a.salary || a.last_name.localeCompare(b.last_name),
);

console.log("employees ORDER BY salary DESC, last_name ASC : ");

console.log(employeesSorted);

//6 SELECT * FROM employees ORDER BY employee_id LIMIT 3 OFFSET 3;
console.log("sorting by employee_id asc, limit 3 offset 3");

const employeesSortedById = employees.toSorted(
  (a, b) => a.employee_id - b.employee_id,
);
const limitedEmployees = employeesSortedById.slice(3, 6);

console.log(limitedEmployees);
