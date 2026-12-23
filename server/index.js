import { connectToDatabase, seedDefaultCategories } from './src/database.js'
import { app } from './src/app.js'
import { config } from './src/config.js'

await connectToDatabase()
await seedDefaultCategories()

app.listen(config.port, () => {
  console.log(`PocketPath API listening on port ${config.port}`)
})
