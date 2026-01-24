# Forms Patterns

This project uses react-hook-form with Zod validation and shadcn/ui components.

## Standard Form Pattern

```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const schema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Min 8 characters"),
});

type FormValues = z.infer<typeof schema>;

export function MyForm() {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data: FormValues) => {
    // Handle submission
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="email@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={form.formState.isSubmitting}>
          Submit
        </Button>
      </form>
    </Form>
  );
}
```

## Dynamic Arrays (useFieldArray)

```typescript
import { useFieldArray } from "react-hook-form";

const { fields, append, remove } = useFieldArray({
  control: form.control,
  name: "items",
});

return (
  <>
    {fields.map((field, index) => (
      <div key={field.id}>
        <FormField
          control={form.control}
          name={`items.${index}.value`}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input {...field} />
              </FormControl>
            </FormItem>
          )}
        />
        <Button type="button" onClick={() => remove(index)}>
          Remove
        </Button>
      </div>
    ))}
    <Button type="button" onClick={() => append({ value: "" })}>
      Add Item
    </Button>
  </>
);
```

## Common Zod Patterns

```typescript
// Optional string
z.string().optional()

// Number with range
z.number().min(1).max(100)

// Enum
z.enum(["easy", "medium", "hard"])

// Array with min length
z.array(z.string()).min(1, "At least one item required")

// URL validation
z.string().url().optional().or(z.literal(""))

// Transform
z.string().transform((val) => val.trim())
```

## Key Files

- `src/components/ui/form.tsx` - shadcn Form components
- `src/components/ui/input.tsx` - Input component
- `src/components/ui/button.tsx` - Button component
- `src/pages/LoginPage.tsx` - Example form implementation
- `src/pages/SignUpPage.tsx` - Example form implementation
