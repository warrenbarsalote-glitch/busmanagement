<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Department;
use Illuminate\Http\Request;

class DepartmentController extends Controller
{
    public function index()
    {
        return Department::withCount('users')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|unique:departments,name',
            'description' => 'nullable|string'
        ]);
        $dept = Department::create($data);
        return response()->json($dept, 201);
    }

    public function update(Request $request, $id)
    {
        $dept = Department::findOrFail($id);
        $data = $request->validate([
            'name' => 'required|unique:departments,name,'.$id,
            'description' => 'nullable|string'
        ]);
        $dept->update($data);
        return response()->json($dept);
    }

    public function destroy($id)
    {
        Department::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted']);
    }
}