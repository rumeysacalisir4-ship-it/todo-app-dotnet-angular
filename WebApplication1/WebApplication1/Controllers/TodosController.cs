using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controllers;

public record TodoItem(int Id, string Title, bool IsCompleted, string Priority);
public record CreateTodoRequest(string Title, string? Priority);
public record UpdateTodoRequest(string? Title, bool? IsCompleted, string? Priority);

[ApiController]
[Route("api/[controller]")]
public class TodosController : ControllerBase
{
    private static readonly List<TodoItem> Todos =
    [
        new(1, "PrimeNG tema ayarlarını incele", false, "Yüksek"),
        new(2, "API entegrasyonunu test et", true, "Orta")
    ];

    private static int _nextId = 3;

    [HttpGet]
    public ActionResult<IEnumerable<TodoItem>> GetAll()
    {
        return Ok(Todos);
    }

    [HttpPost]
    public ActionResult<TodoItem> Create([FromBody] CreateTodoRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            return BadRequest("Başlık boş olamaz.");

        var item = new TodoItem(
            _nextId++,
            request.Title.Trim(),
            false,
            string.IsNullOrWhiteSpace(request.Priority) ? "Orta" : request.Priority.Trim()
        );

        Todos.Add(item);
        return CreatedAtAction(nameof(GetAll), new { id = item.Id }, item);
    }

    [HttpPut("{id:int}")]
    public ActionResult<TodoItem> Update(int id, [FromBody] UpdateTodoRequest request)
    {
        var index = Todos.FindIndex(x => x.Id == id);
        if (index == -1) return NotFound();

        var current = Todos[index];
        var updated = current with
        {
            Title = request.Title is not null ? request.Title.Trim() : current.Title,
            IsCompleted = request.IsCompleted ?? current.IsCompleted,
            Priority = request.Priority is not null ? request.Priority.Trim() : current.Priority
        };

        Todos[index] = updated;
        return Ok(updated);
    }

    [HttpDelete("{id:int}")]
    public IActionResult Delete(int id)
    {
        var item = Todos.FirstOrDefault(x => x.Id == id);
        if (item == null) return NotFound();

        Todos.Remove(item);
        return NoContent();
    }
}