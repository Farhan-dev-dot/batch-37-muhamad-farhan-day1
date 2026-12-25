import {
  attendances,
  bankAccounts,
  businessTrips,
  departments,
  employees,
  medicalClaims,
  medicalPolicy,
  ptkpTable,
  taxBrackets,
  taxProfiles,
} from "./data.js";

const mlPerHari = 24 * 60 * 60 * 1000;

function getEmployee() {
  return new Promise((resolve) => {
    setTimeout(() => resolve(employees), 100);
  });
}

function getDepartment() {
  return new Promise((resolve) => {
    setTimeout(() => resolve(departments), 80);
  });
}

function getBankAccount() {
  return new Promise((resolve) => {
    setTimeout(() => resolve(bankAccounts), 60);
  });
}

async function findEmployee(idKaryawan) {
  try {
    // let emps = await getEmployee();
    let depts = await getDepartment();
    let banks = await getBankAccount();

    let karyawan = employees.find((e) => e.id === idKaryawan);

    // console.log(karyawan);

    if (!karyawan) {
      throw new Error(`Karyawan dengan ID ${idKaryawan} tidak ditemukan`);
    }

    let hasil = {
      ...karyawan,
      department: depts.find((d) => d.id === karyawan.departmentId)?.name ?? "",
      bank: banks.find((b) => b.employeeId === karyawan.id) ?? null,
    };

    console.log(hasil);
    return hasil;
  } catch (error) {
    console.error("Gagal mengambil data karyawan:", error);
    throw error;
  }
}

function calculateAbsensi(emp, periode) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const catatan = attendances.find(
        (a) => a.employeeId === emp.id && a.period === periode,
      );

      if (!catatan) {
        return reject(
          new Error(`Absensi ${employee.name} periode ${periode} tidak ada`),
        );
      }
      const { hariKerja, hadir, sakit, cuti, alpha } = catatan;
      if (hadir + sakit + cuti + alpha !== hariKerja) {
        return reject(
          new Error(`Absensi ${employee.name} tidak sama dengan hari kerja`),
        );
      }
      const potongan = Math.round((emp.salary / hariKerja) * alpha);

      resolve({
        alpha,
        potongan,
        gajiSetelahAbsensi: emp.salary - potongan,
      });
    }, 100);
  });
}

function calculateTaxPPH(emp, potongan) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const profilPajak = taxProfiles.find((p) => p.employeeId === emp.id);

      const penghasilanKotorTahunan = (emp.salary - potongan) * 12;

      // console.log("kotor", penghasilanKotorTahunan);

      const biayaJabatan = Math.min(penghasilanKotorTahunan * 0.05, 6000000);

      const penghasilanKenaPajak = Math.max(
        penghasilanKotorTahunan -
          biayaJabatan -
          ptkpTable[profilPajak.ptkpStatus],
        0,
      );

      const pkp = Math.floor(penghasilanKenaPajak / 1000) * 1000;

      let pajakTahunan = 0;
      let batasBawah = 0;

      for (const { upTo: batasAtas, rate: tarif } of taxBrackets) {
        if (pkp <= batasBawah) break;

        pajakTahunan += (Math.min(pkp, batasAtas) - batasBawah) * tarif;

        batasBawah = batasAtas;
      }

      if (!profilPajak.hasNpwp) {
        pajakTahunan *= 1.2;
      }

      resolve(Math.round(pajakTahunan / 12));
    }, 100);
  });
}

function calculateBusinessTrip(emp, periode) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const dataPerjalanan = businessTrips.filter(
        (perjalanan) =>
          perjalanan.employeeId === emp.id &&
          perjalanan.status === "COMPLETED" &&
          perjalanan.startDate.startsWith(periode),
      );

      if (!dataPerjalanan) {
        reject("data tidak di temukan");
      }
      let total = 0;

      for (const perjalanan of dataPerjalanan) {
        const jumlahHari =
          (new Date(perjalanan.endDate) - new Date(perjalanan.startDate)) /
            mlPerHari +
          1;

        total +=
          jumlahHari * perjalanan.dailyAllowance +
          perjalanan.transportCost +
          perjalanan.accommodationCost;
      }
      resolve(total);
    }, 200);
  });
}

function calculateMedical(emp, periode) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const daftarKlaim = medicalClaims.filter(
        (klaim) =>
          klaim.employeeId === emp.id &&
          klaim.status === "APPROVED" &&
          klaim.claimDate.startsWith(periode),
      );

      let totalPenggantian = 0;
      for (const klaim of daftarKlaim) {
        totalPenggantian += Math.min(
          klaim.amount,
          medicalPolicy.caps[klaim.type] ?? 0,
        );
      }

      const bpjsKesehatan = Math.round(
        Math.min(emp.salary, medicalPolicy.bpjsKesehatanMaxBase) *
          medicalPolicy.bpjsKesehatanRate,
      );

      resolve({ totalPenggantian, bpjsKesehatan });
    }, 100);
  });
}

async function generatePayroll(idKaryawan, periode) {
  const emp = await findEmployee(idKaryawan);

  const [{ absensi, pajak }, perjalananDinas, kesehatan] = await Promise.all([
    calculateAbsensi(emp, periode).then(async (absensi) => ({
      absensi,
      pajak: await calculateTaxPPH(emp, absensi.potongan),
    })),
    calculateBusinessTrip(emp, periode),
    calculateMedical(emp, periode),
  ]);

  const gajiKotor = emp.salary + perjalananDinas + kesehatan.totalPenggantian;
  console.log("kotor", gajiKotor);

  const gajiBersih =
    gajiKotor - (absensi.potongan + kesehatan.bpjsKesehatan + pajak);

  console.log("bersih", gajiBersih);
  // const gajiBersih =
  //   emp.salary -
  //   absensi.potongan -
  //   kesehatan.bpjsKesehatan -
  //   pajak +
  //   perjalananDinas +
  //   kesehatan.totalPenggantian;

  return {
    idKaryawan,
    nama: emp.name,
    departemen: emp.departement,
    gajiPokok: emp.salary,
    perjalananDinas,
    penggantianKesehatan: kesehatan.totalPenggantian,
    potonganAbsensi: absensi.potongan,
    bpjsKesehatan: kesehatan.bpjsKesehatan,
    pajakPPh: pajak,
    gajiBersih,
    statusPembayaran: emp.bank,
  };
}

async function generatePayrollSummary(periode) {
  const daftarPenggajian = await Promise.all(
    employees.map((emp) => generatePayroll(emp.id, periode)),
  );

  const ringkasan = {
    periode,
    totalKaryawan: daftarPenggajian.length,
    totalGajiPokok: 0,
    totalPerjalananDinas: 0,
    totalKesehatan: 0,
    totalPotonganAbsensi: 0,
    totalBPJS: 0,
    totalPPh: 0,
    totalGajiBersih: 0,
  };

  for (const penggajian of daftarPenggajian) {
    ringkasan.totalGajiPokok += penggajian.gajiPokok;
    ringkasan.totalPerjalananDinas += penggajian.perjalananDinas;
    ringkasan.totalKesehatan += penggajian.penggantianKesehatan;
    ringkasan.totalPotonganAbsensi += penggajian.potonganAbsensi;
    ringkasan.totalBPJS += penggajian.bpjsKesehatan;
    ringkasan.totalPPh += penggajian.pajakPPh;
    ringkasan.totalGajiBersih += penggajian.gajiBersih;
  }

  return { daftarPenggajian, ringkasan };
}

async function main() {
  try {
    const { daftarPenggajian, ringkasan } =
      await generatePayrollSummary("2026-11");

    console.table(daftarPenggajian);
    console.log(ringkasan);
  } catch (error) {
    console.error("Gagal membuat ringkasan penggajian:", error.message);
  }
}

main();
