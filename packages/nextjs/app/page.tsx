"use client";

import Link from "next/link";
import type { NextPage } from "next";

const Home: NextPage = () => {
  return (
    <div className="flex items-center flex-col grow pt-10 px-5">
      <h1 className="text-center text-4xl font-bold mb-4">Журнал посещаемости</h1>
      <p className="text-center text-lg max-w-xl mb-10">
        Преподаватель создаёт занятие и отмечает, кто был. Повторная отметка того же студента на том же занятии не
        принимается. Журнал может прочитать любой адрес.
      </p>
      <div className="flex gap-6 flex-col md:flex-row">
        <Link href="/journal" className="btn btn-primary">
          Посмотреть отметки
        </Link>
        <Link href="/mark" className="btn btn-secondary">
          Поставить отметку
        </Link>
      </div>
    </div>
  );
};

export default Home;
