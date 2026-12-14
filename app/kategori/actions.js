"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import db from "@/lib/db";

export async function simpanKategori(stateSebelumnya, formData) {
    const id = formData.get("id");
    const nama = formData.get("nama").trim();

    if (nama === "") {
        return { galat: "Nama kategori wajib diisi.", nama };
    }
    if (nama.length > 50) {
        return { galat: "Nama kategori maksimal 50 karakter.", nama };
    }

    try {
        if (id) {
            await db.query("UPDATE kategori SET nama = ? WHERE id = ?", [nama, id]);
        } else {
            await db.query("INSERT INTO kategori (nama) VALUES (?)", [nama]);
        }
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return { galat: `Kategori "${nama}" sudah ada.`, nama };
        }
        throw error;
    }

    revalidatePath("/kategori");
    redirect("/kategori");
}

export async function hapusKategori(stateSebelumnya, formData) {
    const id = formData.get("id");

    try {
        await db.query("DELETE FROM kategori WHERE id = ?", [id]);
    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return { galat: "Masih dipakai buku, tidak bisa dihapus." };
        }
        throw error;
    }

    revalidatePath("/kategori");
    return { galat: "" };

}
