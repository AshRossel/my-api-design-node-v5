import { db } from "./connection.ts";
import { users, habits, entries, tags, habitTags } from "./schema.ts";

const seed = async () => {
    console.log("Seeding database...");

    try {
        console.log('Clearing database...');
        await db.delete(entries);
        await db.delete(habitTags);
        await db.delete(habits);
        await db.delete(tags);
        await db.delete(users);

        console.log('Creating users...');
        const [demoUser] = await db.insert(users).values({
            email: 'demo@user.com',
            password: 'password',
            firstName: 'Demo',
            lastName: 'User',
            username: 'demo_user',
        }).returning();

        console.log('Creating tags...');
        const [healthTag] = await db.insert(tags).values({
            name: 'Health',
            color: '#FF0000',
        }).returning();

        const [exerciseHabit] = await db.insert(habits).values({
            userId: demoUser.id,
            name: 'Exercise',
            description: 'Exercise habit',
            frequency: 'daily',
            targetCount: 1,
        }).returning();

        await db.insert(habitTags).values({
            habitId: exerciseHabit.id,
            tagId: healthTag.id,
        });

        console.log('Adding completion entries')

        const today = new Date()
        today.setHours(12, 0, 0, 0)

        for (let i = 0; i < 7; i++) {
            const date = new Date(today)
            date.setDate(today.getDate() - i)
            await db.insert(entries).values({
                habitId: exerciseHabit.id,
                completionDate: date,
            })
        }

        console.log('DB seeded successfully');
        console.log('user credentials');
        console.log(`email: ${demoUser.email}`);
        console.log(`username: ${demoUser.username}`);
        console.log(`password: ${demoUser.password}`);
    } catch (error) {
        console.error("Error seeding database:", error);
        process.exit(1);
    }
}

if (import.meta.url === `file://${process.argv[1]}`) {
    seed()
        .then(() => {
            process.exit(0)
        })
        .catch((error) => {
            process.exit(1);
        })
}

export default seed
