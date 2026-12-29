export type FileBash = { name: string; data: string };
export type FolderBash = { name: string; children: (FolderBash | FileBash)[] };
export type FileSystemType = { p: (FolderBash | FileBash)[] };

const disk: FolderBash = {
  name: "/",
  children: [
    { name: "bin", children: [] },
    { name: "dev", children: [] },
    { name: "lib64", children: [] },
    { name: "media", children: [] },
  ],
};

/*
Generate virtual file system based of "../file-system" folder.
*/
function generateFS(fileMap: Record<string, string>) {
  for (const path in fileMap) {
    const virtualFsPath = path.split("/").slice(2);
    let currentFolder = disk;
    virtualFsPath.forEach((name, i, arr) => {
      const isFile = i === arr.length - 1; // last item of virtualFsPath will always be a file.
      if (isFile) {
        currentFolder.children.push({ name, data: fileMap[path] });
      } else {
        let next = currentFolder.children.find((f) => f.name === name) as
          | FolderBash
          | undefined;
        if (!next) {
          next = { name, children: [] };
          currentFolder.children.push(next);
        }

        currentFolder = next;
      }
    });
  }
}

generateFS(
  import.meta.glob("../file-system/**/*.md", {
    query: "?raw",
    import: "default",
    eager: true,
  })
);

generateFS(
  import.meta.glob("../file-system/**/*.png", {
    query: "?url",
    import: "default",
    eager: true,
  })
);

// Show projects in the same order as the Projects list on the page
const PROJECT_ORDER = ["Tuliza.md", "DIY_IT_Support.md", "Grace_Abounds.md", "Flame.md", "Silicone_Tundra.md", "Three_Abreast.md", "Makao_Stays.md", "Safiri_Trips.md", "Atlas_Antiqua.md", "Orbiter.md", "Product_Review_Analysis.md", "Full_Stack_Capstone.md", "IBM_Cloud_Capstone.md", "RedStore.md", "Staybnb.md", "Edufold.md"];
(function sortProjects(folder: any) {
  if (!folder || !folder.children) return;
  if (folder.name === "projects")
    folder.children.sort((a: any, b: any) => {
      const i = PROJECT_ORDER.indexOf(a.name), j = PROJECT_ORDER.indexOf(b.name);
      return (i < 0 ? 999 : i) - (j < 0 ? 999 : j);
    });
  folder.children.forEach(sortProjects);
})(disk);

console.log(disk);


export default function FileSystemBash() {
  function _pathStrToArr(p: string) {
    const pathArray = p.split("/");
    // remove trailling slash
    if (pathArray.length > 0 && pathArray.at(-1) === "") pathArray.pop();

    return pathArray;
  }

  function _buildPath(path: (FolderBash | FileBash)[], newPathArray: string[]) {
    for (const p of newPathArray) {
      switch (p) {
        case "":
          // go to root
          path = [disk];
          break;
        case "..":
          // go up a folder
          if (path.length > 1) path.pop();
          break;
        case "~":
          // go home
          path = goHome();
          break;
        case ".":
          // current folder
          break;
        default:
          // goto next location
          const currentFolder = path.at(-1);
          if (!currentFolder || !("children" in currentFolder))
            return undefined;

          const next = currentFolder.children.find((f) => f.name === p);
          if (!next) return undefined;

          path.push(next);
          break;
      }
    }
    return path;
  }

  function getChildren(path: (FolderBash | FileBash)[]) {
    return (path[path.length - 1] as any).children;
  }

  function goHome() {
    const home = disk.children.find((m) => m.name === "home") as FolderBash;
    const user = home.children.find((m) => m.name === "user") as FolderBash;
    return [disk, home, user];
  }

  function goto(path: (FolderBash | FileBash)[], newPath: string) {
    return _buildPath([...path], _pathStrToArr(newPath));
  }
  function make(
    path: (FolderBash | FileBash)[],
    newPath: string,
    type: "file" | "folder"
  ) {
    const newPathArray = _pathStrToArr(newPath);
    const name = newPathArray.pop();

    if (name === undefined) return "bad_args";

    const currentPath = _buildPath([...path], newPathArray);
    const currentFolder = currentPath?.at(-1);

    if (!currentFolder || !("children" in currentFolder)) return "bad_path";

    // Check if folder allready exisits
    if (currentFolder.children.find((m) => m.name === name))
      return "file_exists";

    currentFolder.children.push(
      type === "folder" ? { name, children: [] } : { name, data: "" }
    );
    return "ok";
  }

  return { getChildren, goHome, goto, make };
}
