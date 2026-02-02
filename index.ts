import read = require("node:fs");
import nodeFs = require("node:fs");
import nodeTrace_events = require("node:trace_events");
import node = require("vite");

const readline = require('readline-sync');

enum DayOfWeek {Monday = "Monday", Tuesday = "Tuesday", Wednesday = "Wednesday", Thursday = "Thursday", Friday = "Friday", Saturday = "Saturday", Sunday = "Sunday"}
enum CompletionStatus {Completed = "Completed", Partial = "Partial", NotCompleted = "NotCompleted", Skipped = "Skipped"}
enum HabitCategory {Health = "Health", Productivity = "Productivity", Education = "Education"}

interface IHabit {
    id: number;
    name: string;
    description: string;
    category: HabitCategory;
    counter: number;
    day: DayOfWeek;
    currentDaySeries: number;
}

interface IDailyRecord {
    date: Date;
    habitId: number;
    status: CompletionStatus;
}

class Habit implements IHabit {
    id: number;
    name: string;
    description: string;
    category: HabitCategory;
    counter: number;
    day: DayOfWeek;
    currentDaySeries: number;
    
    constructor(id: number, name: string, description: string, category: HabitCategory, counter: number, day: DayOfWeek, currentDaySeries: number) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.category = category;
        this.counter = counter;
        this.day = day;
        this.currentDaySeries = currentDaySeries;
    }
}

class DailyRecord implements IDailyRecord {
    date: Date;
    habitId: number;
    status: CompletionStatus;
    
    constructor(date: Date, habitId: number, status: CompletionStatus) {
        this.date = date;
        this.habitId = habitId;
        this.status = status;
    }
}


class HabitManager {
    habits: Array<IHabit> = [];
    records: Array<IDailyRecord> = [];


    addHabit(habit: IHabit) {
        this.habits.push(habit);
    }

    completeHabit(habit: IHabit) {
        // this.records.push(new DailyRecord(new Date(), habit.id, CompletionStatus.Completed));
        if (this.records.filter(r => r.habitId === habit.id && r.date.getDate() === new Date().getDate()).length > 0) throw Error("Habit is already completed");
        
        this.records.push(new DailyRecord(new Date(), habit.id, CompletionStatus.Completed));
        let updatedHabit = habit;
        updatedHabit.currentDaySeries++;
        updatedHabit.counter++;
        this.habits[this.habits.indexOf(habit)] = updatedHabit;
    }

    getHabitsByDay(day: DayOfWeek): Array<IHabit> {
        return this.habits.filter(h => h.day == day);
    }

    filterByCategory(category: HabitCategory): Array<IHabit> {
        return this.habits.filter(h => h.category == category);
    }

    // getStatistics(habit: IHabit): object  {}

    // calculateStreak(habit: IHabit): number {}


}

console.log("-------------------------------------- Habit Manager --------------------------------------")

let hm: HabitManager = new HabitManager();


let inp: string;
do {
    console.log("\nSelect an option:\n1. View current habits\n2. Add a habit\n3. Delete a habit\n4. Complete a habit\nq. Quit")
    inp = readline.question("\n");
    switch (inp) {
        case "1":
            if (hm.habits.length === 0 ) {
                console.log("There's no any habits");
                break;
            }
            hm.habits.forEach(h => {
                console.log(`ID: ${h.id}`);
                console.log(`Name: ${h.name}`);
                console.log(`Description: ${h.description}`);
                console.log(`Category: ${h.category}`);
                console.log(`Day: ${h.day}`);
                console.log(`How many times has it been completed in all the time: ${h.counter}`);
                console.log(`Current day series: ${h.currentDaySeries}`);
                console.log(`The status of the habit for today: ${hm.records.find(r => r.habitId === h.id && r.date.getDate() === new Date().getDate())?.status ?? CompletionStatus.NotCompleted}`);
                console.log("\n");
            });
            break;
        case "2":
            let id: number = parseInt(readline.question("Enter the numeric ID of the habit: "));
            let _name: string = readline.question("Enter the name of the habit: ");
            let description: string = readline.question("Enter a description of the habit: ");
            
            let categoriesStrings: Array<string> = Object.keys(HabitCategory).filter(h => isNaN(Number(h)));
            let categoryName: keyof typeof HabitCategory = readline.question(`Enter the habits category (possible categories: ${categoriesStrings.join(", ")}): `);
            let category: HabitCategory = HabitCategory[categoryName as keyof typeof HabitCategory];

            let daysStrings: Array<string> = Object.keys(DayOfWeek).filter(h => isNaN(Number(h)));
            let dayName: keyof typeof DayOfWeek = readline.question(`Enter the day for which the habit is assigned (possible days: ${daysStrings.join(", ")}): `);
            let day: DayOfWeek = DayOfWeek[dayName as keyof typeof DayOfWeek];

            let newHabit: IHabit = new Habit(id, _name, description, category, 0, day, 0);
            
            hm.addHabit(newHabit);
            break;
        case "3":
            inp = readline.question("Enter ID of the habit you want to delete: ");
            let deletedElems: Array<IHabit> | undefined = hm.habits.splice(hm.habits.indexOf(hm.habits.find(h => h.id === parseInt(inp))!), 1)
            if (deletedElems.length > 0) console.log("Habit was succesfully deleted");
            else console.log("Specified habit hasn't been founded");
            break;
        case "4":
            inp = readline.question("Enter ID of the habit you want to complete: ");
            let habit: IHabit | undefined = hm.habits.find(h => h.id === parseInt(inp));
            console.log(typeof habit)
            if (typeof habit === typeof undefined) {
                console.log("Specified habit hasn't been founded");
                break;
            } else {
                try {
                    hm.completeHabit(habit!);
                    console.log("Your habit is completed")
                } catch {
                    console.log("Your habit is already completed for today");
                }
            }

            break;

    }
} while (inp !== "q");
