"use server";
import { getSession } from "@/lib/auth-server";
import { emailTranslator } from "@/lib/email-i18n";
import { crmDb } from "@/lib/supabase/db";
import { revalidatePath } from "next/cache";
import NewTaskFromProject from "@/emails/NewTaskFromProject";
import { deliver } from "@/lib/deliver";
import {
  requireAuthenticated,
  assertCanWriteBoard,
  assertAssignableUser,
  AuthenticationError,
  AuthorizationError,
} from "@/lib/authz";

export const createTask = async (data: {
  title: string;
  user: string;
  board: string;
  priority: string;
  content: string;
  dueDateAt?: Date;
  account?: string;
}) => {
  let authzUser;
  try {
    authzUser = await requireAuthenticated();
  } catch (e) {
    if (e instanceof AuthenticationError) return { error: "Unauthorized" };
    throw e;
  }

  const session = await getSession();
  if (!session) return { error: "Unauthorized" };

  const { title, user, board, priority, content, dueDateAt } = data;

  if (!title || !user || !board || !priority || !content) {
    return { error: "Missing one of the task data" };
  }

  try {
    await assertCanWriteBoard(authzUser, board);
    if (user !== authzUser.id) await assertAssignableUser(authzUser, user);
  } catch (e) {
    if (e instanceof AuthorizationError) return { error: "Forbidden" };
    throw e;
  }

  try {
    const sectionId = await crmDb.sections.findFirst({
      where: { board },
      orderBy: { position: "asc" },
    });

    if (!sectionId) return { error: "No section found" };

    const tasksCount = await crmDb.tasks.count({
      where: { section: sectionId.id },
    });

    const task = await crmDb.tasks.create({
      data: {
        v: 0,
        priority,
        title,
        content,
        dueDateAt,
        section: sectionId.id,
        createdBy: session.user.id,
        updatedBy: session.user.id,
        position: tasksCount > 0 ? tasksCount : 0,
        user,
        taskStatus: "ACTIVE",
      },
    });

    await crmDb.boards.update({
      where: { id: board },
      data: { updatedAt: new Date() },
    });

    // Send email notification if assigning to a different user
    if (user !== session.user.id) {
      try {
        const notifyRecipient = await crmDb.users.findUnique({
          where: { id: user },
        });

        const boardData = await crmDb.boards.findUnique({
          where: { id: board },
        });

        if (notifyRecipient?.email) {
          await deliver("CREATE_TASK_EMAIL", {
            from:
              process.env.NEXT_PUBLIC_APP_NAME +
              " <" +
              process.env.EMAIL_FROM +
              ">",
            to: notifyRecipient.email,
            subject: emailTranslator(notifyRecipient.userLanguage).t("common.newTaskSubject", { title }),
            text: "",
            react: NewTaskFromProject({
              taskFromUser: session.user.name!,
              username: notifyRecipient.name!,
              userLanguage: notifyRecipient.userLanguage!,
              taskData: task,
              boardData,
            }),
          });
        }
      } catch (emailError) {
        console.log("[CREATE_TASK_EMAIL]", emailError);
      }
    }

    revalidatePath("/[locale]/(routes)/projects", "page");
    return { success: true };
  } catch (error) {
    console.log("[CREATE_TASK]", error);
    return { error: "Failed to create task" };
  }
};
