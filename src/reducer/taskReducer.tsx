import * as z from "zod";

const todoSchema = z.object({
    id: z.string(),
    text: z.string(),
    completed: z.boolean()
})

const taskStateSchema = z.object({
    todos: z.array(todoSchema),
    length: z.number(),
    pending: z.number(),
    completed: z.number()
})

export type Todo = z.infer<typeof todoSchema>;
export type TaskState = z.infer<typeof taskStateSchema>;

export type TaskAction =
    | { type: "ADD_TODO", payload: string }
    | { type: "TOGGLE_TODO", payload: string }
    | { type: "DELETE_TODO", payload: string }

const initialState: TaskState = {
    todos: [],
    completed: 0,
    pending: 0,
    length: 0
}

export const getTaskInitialState = (): TaskState => {
    const result = taskStateSchema.safeParse(initialState)

    if (!result.success) {
        console.error(result.error);
        return initialState;
    }

    return result.data
}

const taskReducer = (state: TaskState, action: TaskAction): TaskState => {
    switch (action.type) {
        case "ADD_TODO": {
            const newTodo: Todo = {
                id: crypto.randomUUID(),
                text: action.payload.trim(),
                completed: false,
            }
            return {
                ...state,
                todos: [...state.todos, newTodo],
                length: state.todos.length + 1,
                pending: state.completed + 1
            };
        }
        case "DELETE_TODO":

            const currentTodos = state.todos.filter(todo => todo.id !== action.payload);
            const completedTodos = currentTodos.filter(todo => todo.completed).length;
            const pendingTodos = currentTodos.filter(todo => !todo.completed).length;
            return {
                ...state,
                todos: currentTodos,
                length: currentTodos.length,
                completed: completedTodos,
                pending: pendingTodos
            }
        case "TOGGLE_TODO":
            const updatedTodos = state.todos.map(todo => todo.id === action.payload ?
                { ...todo, completed: !todo.completed }
                :
                todo
            )
            return {
                ...state,
                todos: updatedTodos,
                completed: updatedTodos.filter(todo => todo.completed).length,
                pending: updatedTodos.filter(todo => !todo.completed).length
            }
        default:
            return state;
    }
}

export default taskReducer
