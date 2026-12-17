"use client";

import { useState } from "react";
import { Address } from "@scaffold-ui/components";
import type { NextPage } from "next";
import { isAddress } from "viem";
import { useScaffoldReadContract, useTargetNetwork } from "~~/hooks/scaffold-eth";

function markLabel(status: bigint | number | undefined) {
  const value = status === undefined ? 0 : Number(status);
  if (value === 1) return "был";
  if (value === 2) return "не был";
  return "отметки нет";
}

const JournalPage: NextPage = () => {
  const [idText, setIdText] = useState("1");
  const [student, setStudent] = useState("");
  const { targetNetwork } = useTargetNetwork();
  const id = /^\d+$/.test(idText) ? BigInt(idText) : null;

  const { data: info } = useScaffoldReadContract({
    contractName: "AttendanceJournal",
    functionName: "overview",
  });

  const infoRow = info as unknown as readonly [`0x${string}`, bigint] | undefined;
  const teacher = infoRow?.[0];
  const lessonCount = infoRow?.[1];
  const canReadLesson = id !== null && lessonCount !== undefined && id > 0n && id <= lessonCount;
  const lessonId = id ?? 0n;
  const studentAddress = isAddress(student) ? student : undefined;

  const { data: entry } = useScaffoldReadContract({
    contractName: "AttendanceJournal",
    functionName: "getEntry",
    args: [lessonId, studentAddress ?? "0x0000000000000000000000000000000000000000"],
    query: { enabled: canReadLesson },
  });

  const entryRow = entry as unknown as readonly [string, bigint, bigint] | undefined;
  const createdAt =
    entryRow && entryRow[1] !== undefined ? new Date(Number(entryRow[1]) * 1000).toLocaleString("ru-RU") : "";

  return (
    <div className="flex items-center flex-col grow pt-10 px-5">
      <h1 className="text-3xl font-bold mb-6">Журнал</h1>
      <div className="w-full max-w-md mb-6">
        <p className="mb-2">Преподаватель:</p>
        {teacher ? <Address address={teacher} chain={targetNetwork} /> : <p>...</p>}
        <p className="mt-4">Занятий: {lessonCount === undefined ? "..." : lessonCount.toString()}</p>
      </div>
      <label className="form-control w-full max-w-md mb-4">
        <span className="label-text mb-2">Номер занятия</span>
        <input className="input input-bordered" value={idText} onChange={event => setIdText(event.target.value)} />
      </label>
      <label className="form-control w-full max-w-md mb-6">
        <span className="label-text mb-2">Адрес студента</span>
        <input
          className="input input-bordered"
          placeholder="0x..."
          value={student}
          onChange={event => setStudent(event.target.value)}
        />
      </label>
      {id === null ? (
        <p>Введите номер занятия</p>
      ) : lessonCount === undefined ? (
        <p>...</p>
      ) : !canReadLesson ? (
        <p>Занятие не найдено</p>
      ) : entryRow ? (
        <div className="bg-base-100 border border-base-300 rounded-xl p-6 w-full max-w-md">
          <p className="mb-2">Название: {entryRow[0]}</p>
          <p className="mb-2">Время: {createdAt}</p>
          {student.length === 0 ? (
            <p>Введите адрес студента, чтобы увидеть отметку</p>
          ) : studentAddress === undefined ? (
            <p>Адрес студента записан неверно</p>
          ) : (
            <p>
              Статус: <b>{markLabel(entryRow[2])}</b>
            </p>
          )}
        </div>
      ) : (
        <p>Занятие не найдено</p>
      )}
    </div>
  );
};

export default JournalPage;
