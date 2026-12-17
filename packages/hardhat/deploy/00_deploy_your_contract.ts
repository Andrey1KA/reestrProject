import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;

    await env.deploy("AttendanceJournal", {
      account: deployer,
      artifact: artifacts.AttendanceJournal,
      args: [],
    });
  },
  {
    tags: ["AttendanceJournal"],
  },
);
