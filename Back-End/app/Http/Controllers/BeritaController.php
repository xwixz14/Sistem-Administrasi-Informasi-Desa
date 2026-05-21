<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Berita;

class BeritaController extends Controller
{
    public function index()
    {
        $berita = Berita::orderBy('created_at', 'desc')->take(5)->get();

        // format image url if needed
        $berita->transform(function ($item) {
            if ($item->image && !str_starts_with($item->image, 'http')) {
                $item->image = url('storage/' . $item->image);
            }
            return $item;
        });

        return response()->json($berita);
    }
}
