<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DepartmentController extends Controller
{
    public function index(Request $request)
    {
        $actor = $request->user();
        abort_unless(
            $actor->isProtectedUser()
                || $actor->isSuperAdminRole()
                || $actor->can('view_departments')
                || $actor->can('view_users')
                || $actor->can('create_users')
                || $actor->can('edit_users')
                || $actor->can('delete_users')
                || $actor->can('create_departments')
                || $actor->can('edit_departments')
                || $actor->can('delete_departments'),
            403
        );

        // Fetch all departments and count how many users are in each
        $departments = Department::withCount(['users' => function ($query) {
            $query->whereNull('deleted_at');
        }])->get()->map(function ($dept) {
            return [
                'id' => $dept->id,
                'name' => $dept->name,
                'description' => $dept->description ?? '',
                'user_count' => $dept->users_count,
            ];
        });

        return response()->json($departments);
    }

    public function store(Request $request)
    {
        $this->authorizeDepartmentChange($request, 'create_departments');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('departments', 'name')],
            'description' => 'nullable|string',
        ]);

        $dept = Department::create($validated);

        ActivityLog::record('Created', 'Departments', 'Created department', $dept->name);

        return response()->json(['message' => 'Department created successfully', 'department' => $dept], 201);
    }

    public function update(Request $request, Department $department)
    {
        $this->authorizeDepartmentChange($request, 'edit_departments');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('departments', 'name')->ignore($department->id)],
            'description' => 'nullable|string',
        ]);

        $oldName = $department->name;
        $department->update($validated);

        // If the name changed, update all users who have the old department name
        if ($oldName !== $validated['name']) {
            User::where('department', $oldName)->update(['department' => $validated['name']]);
        }

        ActivityLog::record('Updated', 'Departments', 'Updated department', "{$oldName} → {$department->name}");

        return response()->json(['message' => 'Department updated successfully', 'department' => $department]);
    }

    public function destroy(Request $request, Department $department)
    {
        $this->authorizeDepartmentChange($request, 'delete_departments');

        User::where('department', $department->name)->update(['department' => null]);
        $department->deleted_by_id = $request->user()->id;
        $department->save();
        $department->delete();
        
        ActivityLog::record('Deleted', 'Departments', 'Moved department to trash', $department->name);

        return response()->json(['message' => 'Department moved to trash']);
    }

    private function authorizeDepartmentChange(Request $request, string $permission): void
    {
        $actor = $request->user();
        abort_unless(
            $actor->isProtectedUser()
                || $actor->isSuperAdminRole()
                || ($actor->verified && $actor->can($permission)),
            403
        );
    }
}