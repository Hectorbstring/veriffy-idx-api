import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/*const workflow = await prisma.workflow.findUnique({
    where: { id: "6710d2506170de48ffe1d799" }
  });
  console.log(JSON.stringify(workflow, null, 2));*/
  
  const workflows = await prisma.workflow.findMany();
  
  const workflowIds = workflows.map(workflow => workflow.id);
console.log(JSON.stringify(workflowIds));
  