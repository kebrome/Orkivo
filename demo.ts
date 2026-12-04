import { prisma } from "./lib/prisma";

async function main() {
  const plan = await prisma.plan.create({
    data: {
      title: "Test Plan",
      description: "A plan created by the demo script.",
      deadline: new Date(),
      status: "DONE",
    },
  });

  console.log("Generated ID:", plan.id);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
