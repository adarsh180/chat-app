const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  // Create the two allowed users
  const users = [
    {
      email: 'tiwariadarsh0704@gmail.com',
      password: 'Adarsh0704$$'
    },
    {
      email: 'divyantiwari1804@gmail.com', 
      password: 'Divyani180704$$'
    }
  ]

  for (const userData of users) {
    const existingUser = await prisma.user.findUnique({
      where: { email: userData.email }
    })

    if (!existingUser) {
      const hashedPassword = await bcrypt.hash(userData.password, 12)
      await prisma.user.create({
        data: {
          email: userData.email,
          password: hashedPassword
        }
      })
      console.log(`Created user: ${userData.email}`)
    } else {
      console.log(`User already exists: ${userData.email}`)
    }
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })