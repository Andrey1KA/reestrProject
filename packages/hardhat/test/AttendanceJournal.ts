import { expect } from "chai";
import { network } from "hardhat";
import type { Abi_AttendanceJournal } from "../generated/abis/AttendanceJournal.js";
import { loadAndExecuteDeploymentsFromFiles } from "../rocketh/environment.js";

const { provider, networkHelpers, ethers } = await network.create();

async function deployFixture() {
  const env = await loadAndExecuteDeploymentsFromFiles({ provider });
  const { address, abi } = env.get<Abi_AttendanceJournal>("AttendanceJournal");
  const journal = await ethers.getContractAt(abi, address);
  const [teacher, student] = await ethers.getSigners();
  await journal.createLesson("Seminar 1");
  return { journal, teacher, student };
}

describe("AttendanceJournal", function () {
  it("stores a mark for a student", async function () {
    const { journal, student } = await networkHelpers.loadFixture(deployFixture);

    await journal.mark(1n, student.address, true);

    const entry = await journal.getEntry(1n, student.address);
    expect(entry.status).to.equal(1n);
    const info = await journal.overview();
    expect(info.count).to.equal(1n);
  });

  it("emits AttendanceMarked", async function () {
    const { journal, student } = await networkHelpers.loadFixture(deployFixture);

    await expect(journal.mark(1n, student.address, true))
      .to.emit(journal, "AttendanceMarked")
      .withArgs(1n, student.address, true);
  });

  it("rejects a second mark for the same student and lesson", async function () {
    const { journal, student } = await networkHelpers.loadFixture(deployFixture);

    await journal.mark(1n, student.address, true);
    await expect(journal.mark(1n, student.address, true)).to.be.revertedWith("Mark already set");
    const entry = await journal.getEntry(1n, student.address);
    expect(entry.status).to.equal(1n);
  });
});
