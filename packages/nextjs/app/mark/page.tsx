"use client";

import { useState } from "react";
import type { NextPage } from "next";
import { isAddress } from "viem";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

type TxStatus = "idle" | "loading" | "success" | "error";

const MarkPage: NextPage = () => {
  const { address } = useAccount();
  const [title, setTitle] = useState("");
  const [lessonIdText, setLessonIdText] = useState("1");
  const [student, setStudent] = useState("");
  const [present, setPresent] = useState(true);
  const [lessonStatus, setLessonStatus] = useState<TxStatus>("idle");
  const [lessonDetail, setLessonDetail] = useState("");
  const [markStatus, setMarkStatus] = useState<TxStatus>("idle");
  const [markDetail, setMarkDetail] = useState("");

  const { data: info } = useScaffoldReadContract({
    contractName: "AttendanceJournal",
    functionName: "overview",
  });
  const teacher = (info as unknown as readonly [`0x${string}`, bigint] | undefined)?.[0];

  const { writeContractAsync: createLesson, isMining: lessonMining } = useScaffoldWriteContract({
    contractName: "AttendanceJournal",
  });
  const { writeContractAsync: markStudent, isMining: markMining } = useScaffoldWriteContract({
    contractName: "AttendanceJournal",
  });

  const shownLessonStatus: TxStatus = lessonMining || lessonStatus === "loading" ? "loading" : lessonStatus;
  const shownMarkStatus: TxStatus = markMining || markStatus === "loading" ? "loading" : markStatus;
  const walletIsTeacher =
    address !== undefined && teacher !== undefined && address.toLowerCase() === teacher.toLowerCase();
  const showTeacherWarning = address !== undefined && teacher !== undefined && !walletIsTeacher;

  async function submitLesson() {
    setLessonStatus("loading");
    setLessonDetail("");
    try {
      if (title.trim().length === 0) {
        throw new Error("Введите название");
      }
      const hash = await createLesson({
        functionName: "createLesson",
        args: [title.trim()],
      });
      if (!hash) {
        throw new Error("Транзакция не отправлена");
      }
      setLessonStatus("success");
      setLessonDetail(hash);
    } catch (error) {
      setLessonStatus("error");
      setLessonDetail(error instanceof Error ? error.message : "Ошибка транзакции");
    }
  }

  async function submitMark() {
    setMarkStatus("loading");
    setMarkDetail("");
    try {
      if (!/^\d+$/.test(lessonIdText) || BigInt(lessonIdText) === 0n) {
        throw new Error("Введите номер занятия");
      }
      if (!isAddress(student)) {
        throw new Error("Введите адрес студента");
      }
      const hash = await markStudent({
        functionName: "mark",
        args: [BigInt(lessonIdText), student, present],
      });
      if (!hash) {
        throw new Error("Транзакция не отправлена");
      }
      setMarkStatus("success");
      setMarkDetail(hash);
    } catch (error) {
      setMarkStatus("error");
      setMarkDetail(error instanceof Error ? error.message : "Ошибка транзакции");
    }
  }

  return (
    <div className="flex items-center flex-col grow pt-10 px-5">
      <h1 className="text-3xl font-bold mb-6">Отметка</h1>
      {showTeacherWarning && (
        <p className="mb-6 text-warning">Записывать может только преподаватель</p>
      )}
      <div className="flex flex-col gap-4 w-full max-w-md mb-10">
        <h2 className="text-xl font-semibold">Новое занятие</h2>
        <label className="form-control">
          <span className="label-text mb-2">Название</span>
          <input
            className="input input-bordered"
            placeholder="Семинар 1"
            value={title}
            onChange={event => setTitle(event.target.value)}
          />
        </label>
        <button className="btn btn-primary" onClick={submitLesson} disabled={shownLessonStatus === "loading"}>
          {shownLessonStatus === "loading" ? "Отправка…" : "Создать занятие"}
        </button>
        {shownLessonStatus === "success" && <p className="text-success">Готово. Транзакция: {lessonDetail}</p>}
        {shownLessonStatus === "error" && <p className="text-error">Ошибка. {lessonDetail}</p>}
      </div>
      <div className="flex flex-col gap-4 w-full max-w-md">
        <h2 className="text-xl font-semibold">Отметка студента</h2>
        <label className="form-control">
          <span className="label-text mb-2">Номер занятия</span>
          <input
            className="input input-bordered"
            value={lessonIdText}
            onChange={event => setLessonIdText(event.target.value)}
          />
        </label>
        <label className="form-control">
          <span className="label-text mb-2">Адрес студента</span>
          <input
            className="input input-bordered"
            placeholder="0x..."
            value={student}
            onChange={event => setStudent(event.target.value)}
          />
        </label>
        <div className="flex gap-6">
          <label className="flex gap-2 items-center">
            <input type="radio" name="present" checked={present} onChange={() => setPresent(true)} />
            был
          </label>
          <label className="flex gap-2 items-center">
            <input type="radio" name="present" checked={!present} onChange={() => setPresent(false)} />
            не был
          </label>
        </div>
        <button className="btn btn-primary" onClick={submitMark} disabled={shownMarkStatus === "loading"}>
          {shownMarkStatus === "loading" ? "Отправка…" : "Поставить отметку"}
        </button>
        {shownMarkStatus === "success" && <p className="text-success">Готово. Транзакция: {markDetail}</p>}
        {shownMarkStatus === "error" && <p className="text-error">Ошибка. {markDetail}</p>}
      </div>
    </div>
  );
};

export default MarkPage;
