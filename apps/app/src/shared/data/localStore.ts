import { type LocalStore, openStore } from "@study/db";
import { platform } from "../../platform";

let opening: Promise<LocalStore> | undefined;

/** Локальна БД пристрою (міграції застосовуються при першому відкритті). */
export function getLocalStore(): Promise<LocalStore> {
  opening ??= platform.openSql().then((sql) => openStore(sql, { deviceKind: platform.deviceKind }));
  return opening;
}
